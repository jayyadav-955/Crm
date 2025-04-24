<?php

namespace App\Http\Controllers;

use App\Models\NewRole;
use App\Models\Team;
use App\Models\User;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;
use Illuminate\Support\Str;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */

    public function fetch(Request $request)
    {
        $perPage = $request->input('perpage', 10);

        $users = QueryBuilder::for(User::class)
            ->allowedFilters([
                AllowedFilter::scope('search', 'user_search'),
                AllowedFilter::exact('team', 'team_id'),
                AllowedFilter::exact('role', 'roles.id'),
            ])->with(['team:id,name', 'roles:id,name', 'manager:id,name']);

        return response()->json(paginateResponse($users, $perPage));
    }

    public function index()
    {
        $roles = NewRole::select('id', 'name')->get();
        $teams = Team::select('id', 'name')->get();
        return Inertia::render('configuration/User/Index', compact('teams', 'roles'));
    }

    public function create()
    {
        $teams = Team::select('id', 'name')->get();
        $users = User::select('id', 'name')->get();
        $roles = NewRole::select('id', 'name')->get();
        return Inertia::render('configuration/User/Form', compact('teams', 'roles', 'users'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'team_id' => 'required|exists:teams,id',
            'role_ids' => 'required|array',
            'role_ids.*' => 'exists:roles,id',
            'manager_id' => 'nullable|exists:users,id',
            'name' => 'required|max:100',
            'email' => 'required|email|unique:users',
            'phone_no' => 'nullable|string|size:10|unique:users',
            'password' => ['required', 'confirmed', Password::defaults()],
            'status' => 'required|boolean'
        ]);

        try {
            $user = User::create([
                'team_id' => $request->team_id,
                'manager_id' => $request->manager_id === 0 ? null : $request->manager_id,
                'name' => $request->name,
                'email' => $request->email,
                'phone_no' => $request->phone_no,
                'status' => $request->status,
                'password' => Hash::make($request->password),
            ]);

            $user->syncRoles($request->role_ids);

            return ResponseService::successRedirectResponse('users.index', null, 'userStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    public function edit(User $user)
    {
        $teams = Team::select('id', 'name')->get();
        $users = User::select('id', 'name')->whereNot('id', $user->id)->get(); //for manager selection
        $roles = NewRole::select('id', 'name')->get();

        $user=[
            'id' => $user->id,
            'name' => $user->name,
            'team_id' => $user->team_id,
            'role_ids'=> $user->roles->pluck('id')->toArray(),
            'manager_id' => $user->manager_id,
            'email' => $user->email,
            'phone_no' => $user->phone_no,
            'status' => $user->status
        ];
        
        return Inertia::render('configuration/User/Form', compact('teams', 'roles', 'user', 'users'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, User $user)
    {
        $request->validate([
            'team_id' => 'required|exists:teams,id',
            'role_ids' => 'required|array',
            'role_ids.*' => 'exists:roles,id',
            'manager_id' => 'nullable|exists:users,id',
            'name' => 'required|string|max:100',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'phone_no' => 'nullable|string|size:10|unique:users,phone_no,' . $user->id,
            'password' => ['nullable', 'confirmed', Password::defaults()],
            'status' => 'required|boolean',
        ]);

        try {

            $user->update([
                'team_id' => $request->team_id,
                'manager_id' => $request->manager_id === 0 ? null : $request->manager_id,
                'name' => $request->name,
                'email' => $request->email,
                'phone_no' => $request->phone_no,
                'status' => $request->status,
                'password' => $request->password
                    ? Hash::make($request->password)
                    : $user->password,
            ]);

            $user->syncRoles($request->role_ids);

            return ResponseService::successRedirectResponse('users.index', null, 'userUpdate');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    public function createmglink(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id'
        ]);

        $user = User::find($request->user_id);

        try {
            $ot_uuid = Str::uuid();
            $user->update([
                'ot_uuid' => $ot_uuid
            ]);
            $loginLink = url('/mglink/' . $ot_uuid);

            return redirect()->back()->with('response', [
                'message' => 'One-time login link created successfully.',
                'login_link' => $loginLink
            ]);
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(User $user)
    {
        try {
            $user->delete();
            ResponseService::successResponse('userDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
