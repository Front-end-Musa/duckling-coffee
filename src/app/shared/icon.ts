import { Component, input, ChangeDetectionStrategy } from "@angular/core";
const paths = {
  bag: "M4 7h16l1 14H3L4 7Zm5 2V6a3 3 0 0 1 6 0v3",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  pin: "M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20",
  menu: "M2 6h20M2 12h20M2 18h20",
};
@Component({
  selector: "ui-icon",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <svg
    aria-hidden="true"
    width="21"
    height="21"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path [attr.d]="paths[name()]" />
  </svg>`,
})
export class Icon {
  name = input.required<keyof typeof paths>();
  paths = paths;
}
