import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LeftSideBar } from './layout/left-side-bar/left-side-bar';
import { Footer } from './layout/footer/footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LeftSideBar, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('interfacePfa');
}


