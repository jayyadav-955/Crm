<?php

use App\Http\Controllers\BankController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Newcompanyoverview;
use App\Http\Controllers\Newreport;
use App\Http\Controllers\NewSalesCrm;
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
use App\Http\Controllers\StageAutomationController;
use App\Http\Controllers\TeamController;
use App\Http\Controllers\TicketController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\EventController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {

    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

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

    Route::post('/users/createmglink', [UserController::class, 'createmglink'])->name("users.createmglink")->middleware('permission:users-management');
    Route::get('/users/fetch', [UserController::class, 'fetch'])->name("users.fetch")->middleware('permission:users-management');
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

    // company
    $extendedResource('company', CompanyController::class);
    Route::post('/company/service-save', [CompanyController::class, 'serviceSave'])->name('company.service.save');
    Route::delete('/company/{id}/service-delete', [CompanyController::class, 'serviceDelete'])->name('company.service.destroy');

    Route::post('/company/document-save', [CompanyController::class, 'documentSave'])->name('company.document.save');
    Route::delete('/company/{id}/document-delete', [CompanyController::class, 'documentDelete'])->name('company.document.destroy');
    // company

    // Pipeline
    Route::resource('pipeline', PipelineController::class);
    // Pipeline

    // Lead
    Route::resource('/lead-source', LeadSourceController::class);

    Route::get('/{pipeline}/leads', [LeadController::class, 'index'])->name('lead.index');
    Route::get('/{pipeline}/lead/create', [LeadController::class, 'create'])->name('lead.create');
    Route::get('/{pipelineid}/lead/fetch', [LeadController::class, 'fetch'])->name('lead.fetch');
    Route::get('/lead/{lead_id}', [LeadController::class, 'show'])->name('lead.show');
    Route::post('/lead/store', [LeadController::class, 'store'])->name('lead.store');
    Route::put('/lead/{lead_id}', [LeadController::class, 'update'])->name('lead.update');
    Route::delete('/lead/{lead_id}', [LeadController::class, 'destroy'])->name('lead.destroy');
    Route::patch('/lead/{lead_id}/agentupdate', [LeadController::class, 'agentupdate'])->name('lead.agentupdate');
    Route::patch('/lead/{lead_id}/stageupdate', [LeadController::class, 'stageupdate'])->name('lead.stageupdate');
    Route::patch('/lead/{lead_id}/typeupdate', [LeadController::class, 'typeupdate'])->name('lead.typeupdate');
    Route::post('/lead/note', [LeadController::class, 'note'])->name('lead.note');
    // Lead

    // Ticket
    Route::get('/ticket/lead', [TicketController::class, 'edit'])->name('ticket.lead');

    Route::patch('/ticket/{leadid}/agentupdate', [TicketController::class, 'agentupdate'])->name('ticket.agentupdate');
    Route::patch('/ticket/{leadid}/stageupdate', [TicketController::class, 'stageupdate'])->name('ticket.stageupdate');
    Route::post('/ticket/note', [TicketController::class, 'note'])->name('ticket.note');

    $extendedResource('ticket', TicketController::class);
    // Tickets

    Route::get('/note/{note_id}/pin', [NoteController::class, 'pin'])->name('note.pin');
    $extendedResource('note', NoteController::class);

    $extendedResource('task', TaskController::class, ['fetch', 'index', 'show']);
    Route::get('/task/fetch', [TaskController::class, 'fetch'])->name('task.fetch');
    Route::get('/task', [TaskController::class, 'index'])->name('task.index');
    // Route::patch('/lead/{lead_id}/agentupdate', [LeadController::class, 'agentupdate'])->name('lead.agentupdate');
    Route::patch('/task/{task_id}/updateStatus', [TaskController::class, 'updateStatus'])->name('task.updateStatus');



    // Ticket
    Route::resource('/ticket-source', TicketSourceController::class);
    Route::resource('ticket-help-topic', TicketHelpTopicController::class);



    // Target
    $extendedResource('target', TargetController::class);

    // Calender
    $extendedResource('calendar', EventController::class);

    // PAYMENT
    // Route::resource('payment', OrderController::class);
    Route::get('/payment', [OrderController::class, 'index'])->name('payment.index');
    Route::get('/payment/fetch', [OrderController::class, 'fetch'])->name('payment.fetch');
    Route::get('/payment/{company_id}/create', [OrderController::class, 'create'])->name('payment.create');
    Route::post('/payment/{company_id}/store', [OrderController::class, 'store'])->name('payment.store');


    // Account Teams
    Route::get('/payment/pending', [OrderController::class, 'pendingPayment'])->name('payment.pending');
    Route::get('/payment/pendingfetch', [OrderController::class, 'pendingFetch'])->name('payment.pendingfetch');
    Route::post('/payment/addpayment', [OrderController::class, 'addpayment'])->name('payment.add');

    Route::get('/payment/accounts', [OrderController::class, 'accountIndex'])->name('payment.accountindex');
    Route::get('/payment/accountfetch', [OrderController::class, 'accountsFetch'])->name('payment.accountfetch');
    // Account Teams

    Route::get('/payment/{order_id}', [OrderController::class, 'show'])->name('payment.show');
    Route::get('/payment/{order_id}/edit', [OrderController::class, 'edit'])->name('payment.edit');
    Route::post('/payment/{order_id}/update', [OrderController::class, 'update'])->name('payment.update');
    // delete order
    Route::delete('/payment/delete/{order_id}', [OrderController::class, 'delete_order'])->name('payment.delete_order');



    Route::post('/payment/{order_id}/managerstatus', [OrderController::class, 'managerstatus'])->name('payment.managerstatus');
    Route::post('/payment/{order_id}/status', [OrderController::class, 'status'])->name('payment.accstatus');

    Route::get('/transactions/fetch', [OrderController::class, 'transactionfetch'])->name('transaction.fetch');
    Route::get('/transactions', [OrderController::class, 'transactions'])->name('transactions');
    Route::post('/payment/{transaction}/verify-transaction', [OrderController::class, 'verifyTransaction'])->name('transaction.verify');

    // PAYMENT

    Route::post('/save-device-token', [NotificationController::class, 'storeDeviceToken'])->name('savetoken');
    Route::delete('/notifications/{id}', [NotificationController::class, 'markAsSeen'])->name('notification.destroy');

    Route::get('/search/global', [HelperController::class, 'globalSearch'])->name('global.search');
    Route::get('/pincode/{pincode}', [HelperController::class, 'postaldata'])->name('pincode.search');
    Route::get('/search/company', [HelperController::class, 'searchCompany'])->name('company.search');

    // Automation
    Route::prefix('automation')->name('automation.')->group(function () {
        Route::get('/', [StageAutomationController::class, 'index'])->name('index');
        Route::get('/create', [StageAutomationController::class, 'create'])->name('create');
        Route::post('/', [StageAutomationController::class, 'store'])->name('store');
        Route::get('/{automation}/edit', [StageAutomationController::class, 'edit'])->name('edit');
        Route::put('/{automation}', [StageAutomationController::class, 'update'])->name('update');
        Route::delete('/{automation}', [StageAutomationController::class, 'destroy'])->name('destroy');
    });
       Route::get('/newSales', [NewSalesCrm::class, 'index'])->name('newsales.index');
       Route::post('/newSales', [NewSalesCrm::class, 'store'])->name('newsales.store');
       Route::get('/newSales/fetch', [NewSalesCrm::class, 'fetch'])->name('newsales.fetch');
       Route::put('/newSales/update', [NewSalesCrm::class, 'update'])->name('newsales.update');

       Route::get('/Newcompanyoverview/{id}', [Newcompanyoverview::class, 'index'])->name('Newcompanyoverview.index');
       Route::post('/Newcompanyoverview/{company}/update', [Newcompanyoverview::class, 'Journyupdate'])->name('Newcompanyoverview.update');
       Route::post('/Newcompanyoverview/{company}/companynotes', [Newcompanyoverview::class, 'companynotes'])->name('Newcompanyoverview.companynotes.store');
       Route::delete('/Newcompanyoverview/{noteid}', [Newcompanyoverview::class, 'destroy'])->name('Newcompanyoverview.companynotes.destroy');
       Route::put('/Newcompanyoverview/{noteid}', [Newcompanyoverview::class, 'notesupdate'])->name('Newcompanyoverview.companynotes.update');



      Route::post('/Newcompanyoverview/{company}', [Newcompanyoverview::class, 'storeMeeting'])->name('Newcompanyoverview.meetings.store');
      Route::delete('/Newcompanyoverview/meetings/{meeting}', [Newcompanyoverview::class, 'deletemeeting'])->name('Newcompanyoverview.meetings.deletemeeting');
    Route::get('/Newreport', [Newreport::class, 'index'])->name('Newreport.report');
    Route::get('/Newreport/{companyId}', [Newreport::class, 'notesdata'])->name('Newreport.notesdata');


    // Automation
});

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
