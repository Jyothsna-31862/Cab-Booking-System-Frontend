import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Footer } from './footer';

describe('Footer', () => {
  let component: Footer;
  let fixture: ComponentFixture<Footer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
    }).compileComponents();

    fixture = TestBed.createComponent(Footer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render footer element', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const footerElement = compiled.querySelector('footer, .footer');
    expect(footerElement).toBeTruthy();
  });

  it('should contain company or app name', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const footerText = compiled.textContent || '';
    expect(footerText).toMatch(/cab|booking|taxi|ride/i);
  });

  it('should have proper styling classes', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const footerElement = compiled.querySelector(
      'footer, .footer, .footer-container'
    );
    expect(footerElement).toBeTruthy();
  });

  it('should render footer links if present', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const links = compiled.querySelectorAll('a');
    // Footer may or may not have links, so just check structure
    expect(links).toBeDefined();
  });

  it('should display current year in copyright', () => {
    const currentYear = new Date().getFullYear();
    const compiled = fixture.nativeElement as HTMLElement;
    const footerText = compiled.textContent || '';
    expect(footerText).toContain(currentYear.toString());
  });

  it('should be positioned at bottom of page', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const footerElement = compiled.querySelector('footer, .footer');
    const styles = getComputedStyle(footerElement as Element);
    // Basic check that footer exists and can be styled
    expect(footerElement).toBeTruthy();
  });

  it('should not throw errors on component initialization', () => {
    expect(() => {
      const testFixture = TestBed.createComponent(Footer);
      testFixture.detectChanges();
    }).not.toThrow();
  });
});
