<?php

namespace App\Http\Controllers;

use App\Models\NewRole;
use App\Models\User;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Spatie\Permission\Models\Permission;

class RoleController extends Controller
{
    /**
     * Display a listing of the resource.
     */

    public function getGroupedPermissions()
    {
        $groupedPermissions = Permission::all()->select('id', 'name', 'groupby')->groupBy('groupby');

        $desiredOrder = [
            'access_control',
            'settings',
            'company',
            'lead',
            'ticket',
            'task',
            'payment',
            'target'
        ];

        $orderedPermissions = collect();

        foreach ($desiredOrder as $group) {
            $orderedPermissions[$group] = $groupedPermissions->get($group, collect());
        }
        return $orderedPermissions;
    }

    public function index()
    {
        $roles = NewRole::with('permissions')->whereNot('name', 'Super Admin')->get();
        return Inertia::render('configuration/Role/Index', compact('roles'));
    }

    public function create()
    {
        $permissions = $this->getGroupedPermissions();
        return Inertia::render('configuration/Role/Form', compact('permissions'));
    }

    public function edit(NewRole $role)
    {
        if ($role->name === 'Super Admin') {
            return redirect()->route('roles.index')->with('warning', 'Access Denied');
        }
        $permissions = $this->getGroupedPermissions();

        $rolePermissions = $role->permissions()->pluck('id');

        return Inertia::render('configuration/Role/Form', compact('role', 'permissions', 'rolePermissions'));
    }
    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'id' => 'nullable|exists:roles,id',
            'name' => [
                'required',
                'string',
                'max:100',
                'unique:roles,name,' . $request->id,
            ],
            'permissions' => 'array',
            'permissions.*' => 'exists:permissions,id'
        ]);

        try {
            $role = NewRole::updateOrCreate(
                ['id' => $request->id ?? null],
                $request->only(['name'])
            );

            if ($request->has('permissions')) {
                $permissions = Permission::whereIn('id', $request->permissions)->get(['name'])->toArray();
                $role->syncPermissions($permissions);
            };

            ResponseService::successResponse('roleSaved', $role);
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    public function assign(Request $request)
    {
        $user = User::findOrFail($request->user_id);

        $request->validate([
            'role_ids' => 'required|array',
            'role_ids.*' => 'exists:roles,id',
        ]);

        $user->syncRoles($request->role_ids);

        ResponseService::successResponse('rolesAssigned');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(NewRole $role)
    {
        try {
            if ($role->name === 'Super Admin') {
                return redirect()->route('roles.index')->with('warning', 'Access Denied');
            }
            $role->delete();
            ResponseService::successResponse('roleDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
