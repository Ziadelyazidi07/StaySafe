import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [],
  template: `<div style="display:none"></div>`,
})
export class Register implements OnInit {
  constructor(private router: Router) {}
  ngOnInit() {
    // Registration is handled in the unified /login page with mode=register
    this.router.navigate(['/login'], { queryParams: { mode: 'register' } });
  }
}

