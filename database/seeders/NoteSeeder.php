<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Note;
use Faker\Factory as Faker;

class NoteSeeder extends Seeder
{
    public function run()
    {
        $faker = Faker::create();

        foreach (range(1, 100) as $index) {
            Note::create([
                'title'       => $faker->sentence,
                'description' => $faker->paragraph,
                'user_id'     => 1,
            ]);
        }
    }
}
