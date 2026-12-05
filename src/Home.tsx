import HomeHero from './HomeHero';
import {HomeAbout} from './HomeAbout';
import {HomeSolutions} from './HomeSolutions';
import {HomePartners} from './HomePartners';
import {HomeContact} from './HomeContact';
import {HomeNews, HomeVideoGallery} from './HomeEditorial';
import './home-reference.css';

export default function Home() {
  return <><HomeHero/><HomeAbout/><HomeSolutions/><HomePartners/><HomeContact/><HomeNews/><HomeVideoGallery/></>;
}
