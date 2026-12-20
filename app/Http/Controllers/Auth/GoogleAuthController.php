<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as GoogleUser;
use Symfony\Component\HttpFoundation\RedirectResponse as SymfonyRedirectResponse;

class GoogleAuthController extends Controller
{
    public function redirect(): SymfonyRedirectResponse
    {
        return Socialite::driver('google')->redirect();
    }

    public function callback(Request $request): RedirectResponse
    {
        $googleUser = Socialite::driver('google')->user();

        if (! $googleUser instanceof GoogleUser) {
            return $this->loginError('Google did not provide a verified email address.');
        }

        $providerEmail = $googleUser->getEmail();
        $googleId = $googleUser->getId();
        if (
            ! ($googleUser->user['verified_email'] ?? false)
            || ! is_string($providerEmail)
            || trim($providerEmail) === ''
            || $googleId === ''
        ) {
            return $this->loginError('Google did not provide a verified email address.');
        }

        $email = Str::lower(trim($providerEmail));
        $linkedUser = User::query()->where('google_id', $googleId)->first();
        $emailUser = User::query()->whereRaw('LOWER(email) = ?', [$email])->first();

        if ($linkedUser && $emailUser && ! $linkedUser->is($emailUser)) {
            return $this->loginError('This Google account conflicts with an existing account. Contact support to resolve it.');
        }

        $user = $linkedUser ?? $emailUser;

        if ($user && $user->google_id !== null && $user->google_id !== $googleId) {
            return $this->loginError('This email is already linked to a different Google account.');
        }

        if (! $user) {
            $user = new User;
            $user->name = $googleUser->getName() ?: $email;
            $user->email = $email;
            $user->password = Str::random(64);
        } elseif ($user->email !== $email) {
            $user->email = $email;
        }

        $user->google_id = $googleId;
        $user->email_verified_at ??= Carbon::now();
        $user->save();

        if ($user->two_factor_secret !== null && $user->two_factor_confirmed_at !== null) {
            $request->session()->put('login.id', $user->getKey());

            return redirect()->route('two-factor.login');
        }

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->intended(route('quotes'));
    }

    private function loginError(string $message): RedirectResponse
    {
        return redirect()->route('login')->with('authError', $message);
    }
}
