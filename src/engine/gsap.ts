// The ONE place GSAP plugins are registered. Always import gsap from here.
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(SplitText, DrawSVGPlugin);
gsap.config({ nullTargetWarn: false });

export type Timeline = gsap.core.Timeline;
export type Tween = gsap.core.Tween;
export { gsap, SplitText, DrawSVGPlugin };
