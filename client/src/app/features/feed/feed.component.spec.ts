import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FeedComponent } from './feed.component';
import { SessionService } from '../../core/services/session.service';
import { ApiService } from '../../core/services/api.service';

describe('FeedComponent (Reel Stream Feed & Category Filter Bar)', () => {
  let component: FeedComponent;
  let fixture: ComponentFixture<FeedComponent>;
  let sessionService: SessionService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeedComponent, HttpClientTestingModule],
      providers: [SessionService, ApiService]
    }).compileComponents();

    fixture = TestBed.createComponent(FeedComponent);
    component = fixture.componentInstance;
    sessionService = TestBed.inject(SessionService);
    fixture.detectChanges();
  });

  it('should create the FeedComponent', () => {
    expect(component).toBeTruthy();
  });

  it('should render the category filters toolbar', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const toolbar = compiled.querySelector('.category-filters-bar');
    expect(toolbar).toBeTruthy();
    expect(toolbar?.getAttribute('role')).toBe('toolbar');
  });

  it('should navigate to next and previous reels', () => {
    const initialIndex = component.currentIndex();
    component.nextReel();
    expect(component.currentIndex()).toBeGreaterThanOrEqual(initialIndex);
    component.prevReel();
    expect(component.currentIndex()).toBe(initialIndex);
  });
});
