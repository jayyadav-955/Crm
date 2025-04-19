<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Company;
use App\Models\CompanyService;
use App\Models\PlatformUrl;
use App\Models\Service;
use Illuminate\Database\Eloquent\Factories\Factory;

class CompanyServiceFactory extends Factory
{
    protected $model = CompanyService::class;

    public function definition(): array
    {
        return [
            // 'company_id'   => Company::inRandomOrder()->first()?->id,
            'category_id'  => Category::inRandomOrder()->first()?->id,
            'platform_id'  => PlatformUrl::inRandomOrder()->first()?->id,
            'username'     => $this->faker->userName,
            'status'       => $this->faker->randomElement(['1', '0']),
        ];
    }
}
