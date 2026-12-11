import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ConfiguracionService } from './configuracion.service';

@Injectable({
  providedIn: 'root'
})
export class PermisosService {

  private permisos?: Promise<Set<string>>;

  constructor(private readonly configuracionService: ConfiguracionService) { }

  async tienePermiso(nombreOpcion: string): Promise<boolean> {
    const permisos = await this.obtenerPermisos();
    return permisos.has(nombreOpcion);
  }

  private obtenerPermisos(): Promise<Set<string>> {
    if (!this.permisos) {
      this.permisos = this.cargarPermisos();
    }
    return this.permisos;
  }

  private async cargarPermisos(): Promise<Set<string>> {
    const roles = this.obtenerRoles();
    if (roles.length === 0) {
      return new Set();
    }
    try {
      const respuesta: any = await firstValueFrom(
        this.configuracionService.get(`perfil_x_menu_opcion?limit=-1&query=Perfil__Nombre__in:${roles.join('|')}`)
      );
      const registros: any[] = Array.isArray(respuesta) ? respuesta : (respuesta?.Data ?? []);
      return new Set(registros.map(registro => registro?.Opcion?.Nombre).filter(nombre => !!nombre));
    } catch {
      this.permisos = undefined;
      return new Set();
    }
  }

  private obtenerRoles(): string[] {
    try {
      const datos = JSON.parse(atob(localStorage.getItem('user') ?? ''));
      const roles: string[] = [...(datos?.user?.role ?? []), ...(datos?.userService?.role ?? [])];
      return [...new Set(roles.filter(rol => typeof rol === 'string' && !rol.includes('/')))];
    } catch {
      return [];
    }
  }
}
