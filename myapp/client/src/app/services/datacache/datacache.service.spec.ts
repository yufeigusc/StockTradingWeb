import { TestBed } from '@angular/core/testing';

import { DatacacheService } from './datacache.service';

describe('DatacacheService', () => {
  let service: DatacacheService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DatacacheService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
