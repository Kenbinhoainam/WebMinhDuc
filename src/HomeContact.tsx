import {ArrowUpRight} from 'lucide-react';
import {company} from './company';
import {RevealFrame} from './motion';
import {useTranslation} from './i18n';
import {ContactForm} from './Contact';

export function HomeContact() {
  const t = useTranslation();
  const description = t({
    vi:'Cho chúng tôi biết vị trí, số lượng và địa điểm bạn cần. Minh Đức sẵn sàng trao đổi để tìm phương án phù hợp.',
    en:'Tell us the roles, headcount and location you need. Minh Đức is ready to discuss an approach with you.',
    zh:'请告诉我们您需要的岗位、人数和地点。Minh Đức 愿与您共同探讨合适的方案。',
    ko:'필요한 직무, 인원과 지역을 알려주세요. Minh Đức가 적합한 방안을 함께 논의합니다.',
    ja:'必要な職種、人数、勤務地をお知らせください。Minh Đứcが適切な方法を一緒に検討します。',
  });
  return <section id="business-contact" tabIndex={-1} aria-labelledby="business-heading" className="home-b2b-contact">
    <div className="home-content-width home-b2b-contact-layout">
      <RevealFrame effect="left" className="home-b2b-intro">
        <h2 id="business-heading" className="home-heading">Gửi nhu cầu nhân lực</h2>
        <p>{description}</p>
        <a className="home-b2b-phone" href={`tel:${company.tel}`}>{company.phone} <ArrowUpRight size={20} aria-hidden="true"/></a>
      </RevealFrame>
      <RevealFrame effect="right"><div className="home-b2b-form">
        <ContactForm initialMode="F01" lockMode source="home-business"/>
      </div></RevealFrame>
    </div>
  </section>;
}
