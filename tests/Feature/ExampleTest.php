<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    public function test_homepage_displays_the_portfolio_landing_page()
    {
        $response = $this->get(route('home'));

        $response->assertOk()->assertInertia(fn (Assert $page) => $page->component('portfolio'));
    }

    public function test_authenticated_users_can_visit_the_portfolio_landing_page()
    {
        $this->actingAs(User::factory()->create());

        $response = $this->get(route('home'));

        $response->assertOk()->assertInertia(fn (Assert $page) => $page->component('portfolio'));
    }

    public function test_guests_are_redirected_to_login_from_the_quote_generator()
    {
        $response = $this->get(route('quotes'));

        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_visit_the_quote_generator()
    {
        $this->actingAs(User::factory()->create());

        $response = $this->get(route('quotes'));

        $response->assertOk()->assertInertia(fn (Assert $page) => $page->component('quote-generator'));
    }
}
