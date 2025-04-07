<?php

use App\Http\Controllers\BankController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\BusinesstypeController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CompanyController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\HelperController;
use App\Http\Controllers\LeadController;
use App\Http\Controllers\LeadSourceController;
use App\Http\Controllers\TicketSourceController;
use App\Http\Controllers\TicketHelpTopicController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\TargetController;

use App\Http\Controllers\OrderController;
use App\Http\Controllers\PipelineController;
use App\Http\Controllers\PlatformUrlController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\TeamController;
use App\Http\Controllers\TicketController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    $extendedResource = function ($prefix, $controller, $except = []) {
        Route::group(['prefix' => $prefix], static function () use ($controller, $prefix, $except) {
            if (!in_array('fetch', $except)) {
                Route::get('/fetch', [$controller, 'fetch'])->name("{$prefix}.fetch");
            }

            if (!in_array('postupdate', $except)) {
                Route::post('/{id}/update', [$controller, 'update'])->name("{$prefix}.postupdate");
            }
        });
        Route::resource($prefix, $controller)->except($except);
    };


    Route::middleware(['permission:roles-management'])->group(function () {
        Route::resource('roles', RoleController::class);
        Route::post('/roles/assign', [RoleController::class, 'assign'])->name('roles.assign');
    });

    Route::resource('users', UserController::class)->middleware('permission:users-management');

    Route::inertia('/configuration', 'configuration/Index');

    Route::middleware(['permission:crm-configuration'])->group(function () {
        Route::resource('business-type', BusinesstypeController::class);
        Route::resource('team', TeamController::class);
        Route::resource('category', CategoryController::class);
        Route::resource('bank', BankController::class);
        Route::resource('platform-urls', PlatformUrlController::class);
        Route::resource('service', ServiceController::class);
    });

    $extendedResource('company', CompanyController::class);
    Route::post('/company/service-save', [CompanyController::class, 'serviceSave'])->name('company.service.save');
    Route::delete('/company/{id}/service-delete', [CompanyController::class, 'serviceDelete'])->name('company.service.destroy');

    // Pipeline
    Route::resource('pipeline', PipelineController::class);
    // Pipeline

    // Lead
    Route::resource('/lead-source', LeadSourceController::class);

    Route::get('/{pipeline}/leads', [LeadController::class, 'index'])->name('lead.index');
    Route::get('/{pipeline}/lead/create', [LeadController::class, 'create'])->name('lead.create');
    Route::get('/{pipelineid}/lead/fetch', [LeadController::class, 'fetch'])->name('lead.fetch');
    Route::get('/lead/{lead}', [LeadController::class, 'show'])->name('lead.show');
    Route::post('/lead/store', [LeadController::class, 'store'])->name('lead.store');
    Route::patch('/lead/{leadid}/agentupdate', [LeadController::class, 'agentupdate'])->name('lead.agentupdate');
    Route::patch('/lead/{leadid}/stageupdate', [LeadController::class, 'stageupdate'])->name('lead.stageupdate');
    Route::post('/lead/note', [LeadController::class, 'note'])->name('lead.note');
    // Lead

    // Ticket

    Route::resource('/ticket', TicketController::class);

    // Ticket

    $extendedResource('note', NoteController::class);

    $extendedResource('task', TaskController::class, ['fetch', 'index', 'show']);
    Route::get('/task/{task_type}/fetch', [TaskController::class, 'fetch'])->name('task.fetch');
    Route::get('/task/{task_type}', [TaskController::class, 'index'])->name('task.index');

    // Ticket
    Route::resource('/ticket-source', TicketSourceController::class);
    Route::resource('ticket-help-topic', TicketHelpTopicController::class);

    // Target
    $extendedResource('target', TargetController::class);



    // PAYMENT
    // Route::resource('payment', OrderController::class);
    Route::get('/payment', [OrderController::class, 'index'])->name('payment.index');
    Route::get('/payment/fetch', [OrderController::class, 'fetch'])->name('payment.fetch');
    Route::get('/payment/{company_id}/create', [OrderController::class, 'create'])->name('payment.create');
    Route::post('/payment/{company_id}/store', [OrderController::class, 'store'])->name('payment.store');

    // Account Teams
    Route::get('/payment/accounts', [OrderController::class, 'accountIndex'])->name('payment.accountindex');
    Route::get('/payment/accountfetch', [OrderController::class, 'accountsFetch'])->name('payment.accountfetch');
    // Account Teams

    Route::get('/payment/{order_id}', [OrderController::class, 'show'])->name('payment.show');
    Route::post('/payment/{order_id}/managerstatus', [OrderController::class, 'managerstatus'])->name('payment.managerstatus');
    Route::post('/payment/{order_id}/status', [OrderController::class, 'status'])->name('payment.accstatus');
    // PAYMENT

    Route::post('/save-device-token', [NotificationController::class, 'storeDeviceToken'])->name('savetoken');
    Route::delete('/notifications/{id}', [NotificationController::class, 'markAsSeen']);

    Route::get('/pincode/{pincode}', [HelperController::class, 'postaldata'])->name('pincode.search');
    Route::get('/search/company', [HelperController::class, 'searchCompany'])->name('company.search');
});

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
