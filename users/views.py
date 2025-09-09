from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import get_user_model
from .serializers import UserSerializer, CustomTokenObtainPairSerializer
from .permissions import IsRoleAdmin, IsAdminOrSelf
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.exceptions import TokenError, InvalidToken
from drf_spectacular.utils import extend_schema
from core.viewsets import BaseViewSet, build_response


User = get_user_model()

@extend_schema(tags=["Users"])
class UserViewSet(BaseViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_permissions(self):
        if self.action in ["list"]:
            permission_classes = [IsRoleAdmin]
        elif self.action in ["retrieve", "update", "partial_update", "destroy"]:
            permission_classes = [IsAdminOrSelf]
        else:
            permission_classes = [IsAuthenticated]
        return [permission() for permission in permission_classes]
    
    @extend_schema(tags=["Users"])
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)
    
    @extend_schema(tags=["Users"])
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)
    
    @extend_schema(tags=["Users"])
    def create(self, request, *args, **kwargs):
        return super().create(request, *args, **kwargs)
    
    @extend_schema(tags=["Users"])
    def update(self, request, *args, **kwargs):
        return super().update(request, *args, **kwargs)
    
    @extend_schema(tags=["Users"])
    def partial_update(self, request, *args, **kwargs):
        return super().partial_update(request, *args, **kwargs)
    
    @extend_schema(tags=["Users"])
    def destroy(self, request, *args, **kwargs):
        return super().destroy(request, *args, **kwargs)


# JWT Auth
@extend_schema(tags=["Auth"])
class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        try:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            data = serializer.validated_data

            return build_response(
                success=True,
                http_status=status.HTTP_200_OK,
                data=data,
                message="Success Login"
            )
        except TokenError as e:
            # Captura errores de token de JWT
            return build_response(
                success=False,
                http_status=status.HTTP_401_UNAUTHORIZED,
                data=None,
                message=str(e)
            )
        except Exception as e:
            # Captura cualquier otro error
            return build_response(
                success=False,
                http_status=status.HTTP_400_BAD_REQUEST,
                data=None,
                message=str(e)
            )

@extend_schema(tags=["Auth"])
class CustomTokenRefreshView(TokenRefreshView):

    @extend_schema(tags=["Auth"])
    def post(self, request, *args, **kwargs):
        try:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            data = serializer.validated_data

            return build_response(
                success=True,
                http_status=status.HTTP_200_OK,
                data=data,
                message="Token refreshed successfully"
            )
        except InvalidToken as e:
            return build_response(
                success=False,
                http_status=status.HTTP_401_UNAUTHORIZED,
                data=None,
                message=str(e)
            )
        except Exception as e:
            return build_response(
                success=False,
                http_status=status.HTTP_400_BAD_REQUEST,
                data=None,
                message=str(e)
            )