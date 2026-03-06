import { NgModule, ModuleWithProviders, InjectionToken } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';

export interface ShipKitConfig {
  apiUrl: string;
}

export const SHIPKIT_CONFIG = new InjectionToken<ShipKitConfig>('SHIPKIT_CONFIG');

@NgModule({
  imports: [HttpClientModule],
})
export class ShipKitModule {
  static forRoot(config: ShipKitConfig): ModuleWithProviders<ShipKitModule> {
    return {
      ngModule: ShipKitModule,
      providers: [
        { provide: SHIPKIT_CONFIG, useValue: config },
        // TODO: Add services here
      ],
    };
  }
}
