<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Socialite\Contracts\Provider;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as GoogleUser;
use Mockery;
use Tests\TestCase;

class GoogleAuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_users_can_start_google_authentication(): void
    {
        $provider = Mockery::mock(Provider::class);
        $provider->shouldReceive('redirect')->once()->andReturn(redirect('/google-consent'));
        Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

        $this->get(route('google.redirect'))->assertRedirect('/google-consent');
    }

    public function test_verified_google_users_can_register_and_authenticate(): void
    {
        $this->mockGoogleUser(GoogleUser::fake([
            'id' => 'google-user-123',
            'name' => 'Google User',
            'email' => 'NewUser@gmail.com',
            'verified_email' => true,
        ]));

        $response = $this->get(route('google.callback'));

        $response->assertRedirect(route('dashboard'));
        $this->assertAuthenticated();

        $user = User::query()->where('email', 'newuser@gmail.com')->firstOrFail();
        $this->assertSame('google-user-123', $user->google_id);
        $this->assertNotNull($user->email_verified_at);
        $this->assertSame('Google User', $user->name);
    }

    public function test_verified_google_users_can_link_an_existing_email_account(): void
    {
        $user = User::factory()->unverified()->create([
            'email' => 'existing@gmail.com',
        ]);
        $passwordHash = $user->password;

        $this->mockGoogleUser(GoogleUser::fake([
            'id' => 'google-user-456',
            'email' => 'existing@gmail.com',
            'verified_email' => true,
        ]));

        $response = $this->get(route('google.callback'));

        $response->assertRedirect(route('dashboard'));
        $this->assertAuthenticatedAs($user);
        $this->assertSame($passwordHash, $user->fresh()->password);
        $this->assertSame('google-user-456', $user->fresh()->google_id);
        $this->assertNotNull($user->fresh()->email_verified_at);
    }

    public function test_unverified_google_emails_are_rejected(): void
    {
        $this->mockGoogleUser(GoogleUser::fake([
            'id' => 'google-user-789',
            'email' => 'unverified@gmail.com',
            'verified_email' => false,
        ]));

        $response = $this->get(route('google.callback'));

        $response->assertRedirect(route('login'));
        $response->assertSessionHas('authError');
        $this->assertGuest();
        $this->assertDatabaseCount('users', 0);
    }

    public function test_google_account_cannot_be_linked_to_an_email_already_linked_elsewhere(): void
    {
        $user = User::factory()->create(['email' => 'taken@gmail.com']);
        $user->google_id = 'another-google-user';
        $user->save();

        $this->mockGoogleUser(GoogleUser::fake([
            'id' => 'google-user-new',
            'email' => 'taken@gmail.com',
            'verified_email' => true,
        ]));

        $response = $this->get(route('google.callback'));

        $response->assertRedirect(route('login'));
        $response->assertSessionHas('authError');
        $this->assertGuest();
        $this->assertSame('another-google-user', $user->fresh()->google_id);
    }

    public function test_google_authentication_respects_enabled_two_factor_authentication(): void
    {
        $user = User::factory()->withTwoFactor()->create([
            'email' => 'twofactor@gmail.com',
        ]);

        $this->mockGoogleUser(GoogleUser::fake([
            'id' => 'google-user-twofactor',
            'email' => $user->email,
            'verified_email' => true,
        ]));

        $response = $this->get(route('google.callback'));

        $response->assertRedirect(route('two-factor.login'));
        $response->assertSessionHas('login.id', $user->id);
        $this->assertGuest();
    }

    private function mockGoogleUser(GoogleUser $googleUser): void
    {
        $provider = Mockery::mock(Provider::class);
        $provider->shouldReceive('user')->once()->andReturn($googleUser);
        Socialite::shouldReceive('driver')->with('google')->andReturn($provider);
    }
}
