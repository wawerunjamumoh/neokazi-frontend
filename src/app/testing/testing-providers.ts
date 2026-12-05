import { EnvironmentProviders, Provider } from '@angular/core';
import { IMAGE_LOADER } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { heroImageLoader } from '../core/responsive-image-loader';

/**
 * Shared TestBed providers for component specs.
 *
 * Gives specs a real HttpClient (in testing mode, so no request ever leaves the
 * process), the router services that RouterLink/routerLinkActive need, and a
 * neutral ActivatedRoute so components that read route params can be created
 * outside a routed context.
 */
export function provideTestProviders(): (Provider | EnvironmentProviders)[] {
  const paramMap = convertToParamMap({});

  const activatedRouteStub: Partial<ActivatedRoute> = {
    snapshot: {
      paramMap,
      queryParamMap: paramMap,
      params: {},
      queryParams: {},
      data: {},
      url: [],
      fragment: null,
      outlet: 'primary',
      component: null,
      routeConfig: null,
    } as unknown as ActivatedRoute['snapshot'],
    params: of({}),
    queryParams: of({}),
    paramMap: of(paramMap),
    queryParamMap: of(paramMap),
    data: of({}),
    url: of([]),
    fragment: of(null),
  };

  return [
    provideRouter([]),
    provideHttpClient(),
    provideHttpClientTesting(),
    { provide: IMAGE_LOADER, useValue: heroImageLoader },
    { provide: ActivatedRoute, useValue: activatedRouteStub },
  ];
}
