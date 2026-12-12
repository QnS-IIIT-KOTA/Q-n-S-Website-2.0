import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
CustomEase.create('cine', '0.22, 1, 0.36, 1');
CustomEase.create('cineInOut', '0.65, 0, 0.35, 1');

export { gsap, ScrollTrigger, SplitText };
