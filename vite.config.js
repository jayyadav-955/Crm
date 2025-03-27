import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css', 
                'resources/js/app.jsx', 
                'resources/js/layouts/app/*.jsx'  // Include layouts
            ],
            ssr: 'resources/js/ssr.jsx',
            // refresh: [
            //     'resources/views/**',    // Only Blade files
            //     'resources/css/**',      // Tailwind CSS
            //     'resources/js/**'        // React/JS
            // ]
        }),
        react(),
        tailwindcss(),
    ],
    esbuild: {
        jsx: 'automatic',
    },
    resolve: {
        alias: {
            'ziggy-js': resolve(__dirname, 'vendor/tightenco/ziggy'),
        },
    },
    server: {
        watch: {
            ignored: [
                '**/vendor/**', 
                '**/app/**', 
                '**/routes/**', 
                '**/database/**', 
                '**/lang/**', 
                '**/config/**'
            ]
        }
    }
});
