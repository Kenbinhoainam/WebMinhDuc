import {DemoPreviewBanner, useClientDemoBridge} from './DemoPreviewBanner';
import HomeHero from './HomeHero';
import {HomeAbout} from './HomeAbout';
import {HomeSolutions} from './HomeSolutions';
import {HomePartners} from './HomePartners';
import {HomeNews} from './HomeEditorial';
import {HomeContact} from './HomeContact';
import './home-reference.css';

export default function Home() {
  const {demoPreview} = useClientDemoBridge();
  return (
    <>
      {demoPreview && <DemoPreviewBanner cmsSection="pages" />}
      <HomeHero />
      <HomeAbout />
      <HomeSolutions />
      <HomePartners />
      <HomeNews />
      <HomeContact />
    </>
  );
}
