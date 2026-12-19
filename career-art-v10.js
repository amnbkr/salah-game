import {characters} from './career-characters-v10.js';
import {scenes,woodboard} from './career-scenes-v10.js';
export const careerArt={woodboard,...Object.fromEntries(Object.entries(characters).map(([key,value])=>[key,{...value,bg:scenes[key]}]))};
