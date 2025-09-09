from rest_framework import viewsets, status
from rest_framework.response import Response

# ---------------------------
# Función de respuesta uniforme
# ---------------------------
def build_response(success: bool, http_status: int, data=None, message=None):
    return Response({
        "success": success,
        "status": http_status,
        "data": data,
        "message": message,
    }, status=http_status)

# ---------------------------
# BaseViewSet genérico
# ---------------------------
class BaseViewSet(viewsets.ModelViewSet):
    """
    ViewSet base que captura excepciones y devuelve
    respuestas uniformes para todos los endpoints.
    """

    def list(self, request, *args, **kwargs):
        try:
            queryset = self.filter_queryset(self.get_queryset())
            serializer = self.get_serializer(queryset, many=True)
            return build_response(True, status.HTTP_200_OK, serializer.data, "List retrieved successfully")
        except Exception as e:
            return build_response(False, status.HTTP_400_BAD_REQUEST, None, str(e))

    def retrieve(self, request, *args, **kwargs):
        try:
            instance = self.get_object()
            serializer = self.get_serializer(instance)
            return build_response(True, status.HTTP_200_OK, serializer.data, "Item retrieved successfully")
        except Exception as e:
            return build_response(False, status.HTTP_404_NOT_FOUND, None, str(e))

    def create(self, request, *args, **kwargs):
        try:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            self.perform_create(serializer)
            return build_response(True, status.HTTP_201_CREATED, serializer.data, "Item created successfully")
        except Exception as e:
            return build_response(False, status.HTTP_400_BAD_REQUEST, None, str(e))

    def update(self, request, *args, **kwargs):
        try:
            partial = kwargs.pop('partial', False)
            instance = self.get_object()
            serializer = self.get_serializer(instance, data=request.data, partial=partial)
            serializer.is_valid(raise_exception=True)
            self.perform_update(serializer)
            return build_response(True, status.HTTP_200_OK, serializer.data, "Item updated successfully")
        except Exception as e:
            return build_response(False, status.HTTP_400_BAD_REQUEST, None, str(e))

    def partial_update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        try:
            instance = self.get_object()
            self.perform_destroy(instance)
            return build_response(True, status.HTTP_200_OK, None, "Item deleted successfully")
        except Exception as e:
            return build_response(False, status.HTTP_400_BAD_REQUEST, None, str(e))
