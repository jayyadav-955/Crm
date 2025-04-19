<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Company;
use App\Models\CompanyService;

class CompanyServiceSeeder extends Seeder
{
    public function run(): void
    {
        $companies = Company::all();

        foreach ($companies as $company) {
            $count = rand(1, 2); // max 2 services
            CompanyService::factory()
                ->count($count)
                ->create(['company_id' => $company->id]);
        }
    }
}
