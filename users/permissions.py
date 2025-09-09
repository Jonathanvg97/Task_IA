from rest_framework import permissions

class IsRoleAdmin(permissions.BasePermission):
    """
    Allows access only to admin users.
    """ 

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == "admin")

class IsAdminOrSelf(permissions.BasePermission):
    """
    Allows only admin users to update or delete any profile.
    """ 

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.role == "admin":
            return True
        return obj == request.user