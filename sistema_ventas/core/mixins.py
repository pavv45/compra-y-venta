from django.contrib import messages
from django.urls import reverse_lazy
from django.shortcuts import redirect


class ValidatePermissionRequiredMixin:
    """
    Mixin para validar permisos (por ahora solo verifica login)
    """
    permission_required = ''
    url_redirect = None

    def dispatch(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return redirect('core:home')
        return super().dispatch(request, *args, **kwargs)

    def get_url_redirect(self):
        if self.url_redirect is None:
            return reverse_lazy('core:home')
        return self.url_redirect


class ListViewMixin:
    """
    Mixin para las vistas de listado
    """

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)

        # Obtener el nombre del modelo en minúsculas
        entity = self.model.__name__.lower()

        context['title'] = self.model._meta.verbose_name_plural

        # URL correcta para crear (dinámica)
        context['create_url'] = reverse_lazy(f'core:{entity}_create')

        # URL correcta para listar (dinámica)
        context['list_url'] = reverse_lazy(f'core:{entity}_list')

        context['entity'] = self.model._meta.verbose_name
        return context


class CreateViewMixin:
    """
    Mixin para las vistas de creación
    """

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = f'Crear {self.model._meta.verbose_name}'
        context['entity'] = self.model._meta.verbose_name
        context['list_url'] = self.success_url
        context['action'] = 'add'
        return context

    def form_valid(self, form):
        messages.success(self.request, f'{self.model._meta.verbose_name} creado correctamente')
        return super().form_valid(form)


class UpdateViewMixin:
    """
    Mixin para las vistas de actualización
    """

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = f'Editar {self.model._meta.verbose_name}'
        context['entity'] = self.model._meta.verbose_name
        context['list_url'] = self.success_url
        context['action'] = 'edit'
        return context

    def form_valid(self, form):
        messages.success(self.request, f'{self.model._meta.verbose_name} actualizado correctamente')
        return super().form_valid(form)


class DeleteViewMixin:
    """
    Mixin para las vistas de eliminación
    """

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = f'Eliminar {self.model._meta.verbose_name}'
        context['entity'] = self.model._meta.verbose_name
        context['list_url'] = self.success_url
        return context

    def post(self, request, *args, **kwargs):
        messages.success(self.request, f'{self.model._meta.verbose_name} eliminado correctamente')
        return super().post(request, *args, **kwargs)
