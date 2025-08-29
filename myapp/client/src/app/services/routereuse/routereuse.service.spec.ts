import { TestBed } from '@angular/core/testing';

import { RoutereuseService } from './routereuse.service';

describe('RoutereuseService', () => {
  let service: RoutereuseService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RoutereuseService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
