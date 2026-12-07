import HomeHero from './HomeHero';
import {HomeAbout} from './HomeAbout';
import {HomeSolutions} from './HomeSolutions';
import {HomePartners} from './HomePartners';
import {HomeNews} from './HomeEditorial';
import {HomeContact} from './HomeContact';
import './home-reference.css';

export default function Home() {
  return <><HomeHero /><HomeAbout /><HomeSolutions /><HomePartners /><HomeNews /><HomeContact /></>;
}
