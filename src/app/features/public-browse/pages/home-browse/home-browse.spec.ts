import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomeBrowse } from './home-browse';

describe('HomeBrowse', () => {
  let component: HomeBrowse;
  let fixture: ComponentFixture<HomeBrowse>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeBrowse],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeBrowse);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
