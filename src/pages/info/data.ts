import {company} from '../../company';
export const uploads = '/WebMinhDuc/mirror/www.hr2b.com/wp-content/uploads/';
export const assets = {
  about: `${uploads}2025/10/about-banner.jpg`,
  services: `${uploads}2025/09/Staff-oursourcing.jpg`,
  recruitment: `${uploads}2025/10/Executive-Search-banner.jpg`,
  news: `${uploads}2025/09/Tin-tuc.jpg`,
  logistics: `${uploads}2025/08/staffing-logictis-1.jpg`,
  salary: `${uploads}2025/08/khung-luong-canh-tranh.jpg`,
  privacy: `${uploads}2026/11/bao-mat-thong-tin-tien-luong.jpg`,
  opportunity: `${uploads}2025/09/Co-hoi-viec-lam-scaled.jpg`,
  contact: `${uploads}2025/09/Lien-he.jpg`,
};
export const contact = company;

export const industrialCampus = '/WebMinhDuc/assets/minhduc-v18/industrial-campus.webp';
export const learningSpace = '/WebMinhDuc/assets/minhduc-v18/learning-space.webp';
export const campusAlt = 'Phối cảnh minh họa khu công nghiệp';
export const learningAlt = 'Phối cảnh minh họa không gian học tập';

export type Service = {
  slug: string;
  title: string;
  short: string;
  image: string;
  alt: string;
  prompt: string;
  intro: string;
  card: {
    icon: 'sourcing' | 'leasing' | 'skills' | 'admissions' | 'consulting';
    detail: string;
    photo?: {src: string; width: number; height: number};
  };
  steps: string[];
  questions: [string, string][];
};

export const services: Service[] = [
  {
    slug: 'labor-supply',
    title: 'Giới thiệu & cung ứng nhân lực',
    short: 'Kết nối người lao động và doanh nghiệp theo nhu cầu thực tế.',
    image: '/WebMinhDuc/assets/minhduc-v18/field-team.webp',
    alt: 'Nhóm nhân viên Minh Đức trao đổi ngoài trời',
    prompt: 'Bạn cần bao nhiêu người, tại đâu và khi nào?',
    card: {
      icon: 'sourcing',
      detail: 'Nhà máy xác nhận ca và lịch nhận việc. Minh Đức trao đổi nguồn ứng viên theo từng đợt.',
    },
    intro: 'Minh Đức tiếp nhận nhu cầu tuyển dụng, tìm nguồn và giới thiệu người lao động phù hợp với công việc và điều kiện của doanh nghiệp.',
    steps: ['Tiếp nhận nhu cầu', 'Thống nhất kế hoạch', 'Tìm nguồn và tư vấn', 'Kết nối, phỏng vấn', 'Theo dõi phản hồi'],
    questions: [
      ['Cần cung cấp thông tin gì?', 'Vị trí, số lượng, địa điểm, ca làm và thời gian cần người sẽ giúp làm rõ nhu cầu.'],
      ['Có hỗ trợ tuyển theo đợt không?', 'Có thể trao đổi kế hoạch theo từng đợt; khả năng đáp ứng được xác nhận sau khi tìm hiểu nhu cầu.'],
      ['Chi phí được xác định thế nào?', 'Phạm vi và chi phí được thống nhất theo từng yêu cầu cụ thể.'],
      ['Thời gian triển khai cung ứng thường mất bao lâu?', 'Thời gian phụ thuộc vào số lượng, vị trí và điều kiện làm việc; lịch trình dự kiến được trao đổi rõ ngay khi tiếp nhận nhu cầu.'],
      ['Minh Đức Vina có hỗ trợ đón và hướng dẫn ngày nhận việc không?', 'Đầu mối phụ trách phối hợp hẹn lịch, hướng dẫn giấy tờ cơ bản và kết nối cùng bộ phận tiếp nhận của nhà máy.'],
      ['Có thể điều chỉnh số lượng tuyển khi kế hoạch sản xuất thay đổi không?', 'Có. Hai bên trao đổi cập nhật lịch bổ sung hoặc điều chỉnh tiêu chí theo tiến độ thực tế của chuyền sản xuất.'],
    ],
  },
  {
    slug: 'labor-leasing',
    title: 'Cho thuê lao động',
    short: 'Trao đổi phương án nhân lực linh hoạt cho kế hoạch vận hành.',
    image: industrialCampus,
    alt: campusAlt,
    prompt: 'Ca nào cần bổ sung và trong thời gian bao lâu?',
    card: {
      icon: 'leasing',
      detail: 'Xác định khoảng thời gian và số người cần cho từng ca.',
    },
    intro: 'Dịch vụ cho thuê lao động hướng đến nhu cầu nhân sự theo thời gian và phạm vi công việc được các bên thống nhất.',
    steps: ['Tìm hiểu nhu cầu', 'Đánh giá phương án', 'Thống nhất điều kiện', 'Phối hợp triển khai', 'Theo dõi và phản hồi'],
    questions: [
      ['Có thể thuê theo thời hạn không?', 'Thời hạn và khả năng đáp ứng được trao đổi theo nhu cầu cụ thể.'],
      ['Điều kiện triển khai là gì?', 'Các bên cần xác minh ngành nghề, điều kiện pháp lý và trách nhiệm trước khi ký kết.'],
      ['Chi phí được xác định thế nào?', 'Chi phí phụ thuộc vào phạm vi, thời gian và điều kiện đã thống nhất.'],
      ['Doanh nghiệp có thể tăng hoặc giảm quy mô nhân sự giữa kỳ không?', 'Mọi điều chỉnh số lượng hoặc cơ cấu ca làm việc được hai bên rà soát và thống nhất trước theo thỏa thuận.'],
      ['Ai chịu trách nhiệm điều hành công việc trực tiếp tại xưởng?', 'Doanh nghiệp trực tiếp phân công và quản lý chuyên môn sản xuất; Minh Đức Vina phối hợp đầu mối hồ sơ, chấm công và hỗ trợ người lao động.'],
      ['Minh Đức Vina triển khai cho thuê lao động tại những địa bàn nào?', 'Ưu tiên khu vực công nghiệp trọng điểm phía Bắc gồm Bắc Ninh, Hải Phòng, Quảng Ninh và các tỉnh lân cận.'],
    ],
  },
  {
    slug: 'recruitment',
    title: 'Headhunt & lao động tay nghề',
    short: 'Tìm kiếm và kết nối nhân sự có kinh nghiệm, kỹ năng phù hợp.',
    image: '/WebMinhDuc/assets/minhduc-working-60s.webp',
    alt: 'Trao đổi công việc trong phim giới thiệu Minh Đức',
    prompt: 'Vị trí này cần kiểm tra kỹ năng gì?',
    card: {
      icon: 'skills',
      detail: 'Phạm vi tìm kiếm, tiêu chí kỹ năng và các bước đánh giá là cơ sở trao đổi phí tuyển chọn.',
      photo: {src: '/WebMinhDuc/assets/editorial/business-team.webp', width: 960, height: 780},
    },
    intro: 'Minh Đức hỗ trợ tìm kiếm ứng viên theo yêu cầu vị trí, kinh nghiệm và kỹ năng, từ lao động tay nghề đến các vai trò cần tuyển chọn chuyên sâu.',
    steps: ['Làm rõ vị trí', 'Xác định tiêu chí', 'Tìm kiếm ứng viên', 'Phối hợp tuyển chọn', 'Theo dõi kết quả'],
    questions: [
      ['Vị trí nào có thể trao đổi?', 'Doanh nghiệp có thể chia sẻ yêu cầu cụ thể để đánh giá khả năng hỗ trợ.'],
      ['Ứng viên cần chuẩn bị gì?', 'Thông tin về kinh nghiệm, kỹ năng và mong muốn giúp việc tư vấn phù hợp hơn.'],
      ['Thời gian tuyển là bao lâu?', 'Thời gian phụ thuộc vào vị trí, thị trường và yêu cầu tuyển chọn.'],
      ['Thông tin vị trí tuyển dụng và hồ sơ ứng viên có được bảo mật không?', 'Yêu cầu vị trí của doanh nghiệp và thông tin cá nhân của ứng viên được trao đổi đúng phạm vi tuyển chọn và giữ bảo mật.'],
    ],
  },
  {
    slug: 'college-admissions',
    title: 'Tuyển sinh cao đẳng & đại học',
    short: 'Tìm hiểu cơ hội học tập từ xa và chính quy.',
    image: '/WebMinhDuc/assets/editorial/business-team.webp',
    alt: 'Cố vấn và người học đang trao đổi thông tin chương trình học minh họa',
    prompt: 'Bạn có thể dành thời gian nào cho việc học?',
    card: {
      icon: 'admissions',
      detail: 'Hỏi trường về lịch học trực tuyến, thời gian tự học và địa điểm thi.',
      photo: {src: '/WebMinhDuc/assets/editorial/admissions-seminar.webp', width: 960, height: 788},
    },
    intro: 'Minh Đức giới thiệu thông tin tuyển sinh và hỗ trợ người học tìm hiểu hình thức học, điều kiện và các bước chuẩn bị hồ sơ.',
    steps: ['Tìm hiểu chương trình', 'Chọn hình thức học', 'Nhận tư vấn', 'Chuẩn bị hồ sơ', 'Xác nhận thông tin'],
    questions: [
      ['Có những hình thức nào?', 'Trang tuyển sinh giới thiệu các ví dụ từ xa và chính quy.'],
      ['Thông tin chương trình đã chính thức chưa?', 'Các chương trình trên prototype là dữ liệu minh họa, chưa gắn với trường cụ thể.'],
      ['Làm sao đăng ký?', 'Bạn có thể dùng biểu mẫu tư vấn hoặc hồ sơ minh họa trên trang tuyển sinh.'],
    ],
  },
  {
    slug: 'hr-consulting',
    title: 'Setup tổ chức & phần mềm doanh nghiệp',
    short: 'Cùng làm rõ cấu trúc, quy trình và nhu cầu phần mềm quản lý.',
    image: '/WebMinhDuc/assets/minhduc-meeting-10s.webp',
    alt: 'Đội ngũ Minh Đức ngồi họp quanh bàn',
    prompt: 'Khâu nào đang phải nhập lại dữ liệu?',
    card: {
      icon: 'consulting',
      detail: 'Lắng nghe mục tiêu, nhân sự và quy trình hiện có.',
      photo: {src: learningSpace, width: 1600, height: 900},
    },
    intro: 'Minh Đức trao đổi cùng doanh nghiệp về thiết lập tổ chức, quy trình làm việc và nhu cầu phần mềm hỗ trợ vận hành.',
    steps: ['Lắng nghe hiện trạng', 'Làm rõ mục tiêu', 'Trao đổi phương án', 'Thống nhất phạm vi', 'Theo dõi và điều chỉnh'],
    questions: [
      ['Dịch vụ bao gồm những gì?', 'Phạm vi tổ chức, quy trình và phần mềm được thống nhất theo nhu cầu cụ thể.'],
      ['Có thể trao đổi trước không?', 'Có. Hãy liên hệ và trình bày ngắn gọn vấn đề cần hỗ trợ.'],
      ['Có thay thế tư vấn pháp lý không?', 'Nội dung tư vấn tổng quát không thay thế ý kiến pháp lý chuyên biệt.'],
    ],
  },
];

export const consultingTopics = [
  {title: 'Hiểu hiện trạng', text: 'Lắng nghe mục tiêu, nhân sự và quy trình hiện có.'},
  {title: 'Rõ phương án', text: 'Xác định phạm vi, ưu tiên và cách phối hợp.'},
  {title: 'Hỗ trợ vận hành', text: 'Trao đổi nhu cầu phần mềm phù hợp với thực tế.'},
];

export type ServiceBlueprint = {
  badgeNum: string;
  heroTitleStart: string;
  heroTitleAccent: string;
  heroBadge: string;
  painEyebrow: string;
  painHeading: string;
  painHeadingAccent: string;
  painPoints: readonly {title: string; text: string}[];
  processHeading: string;
  processAccent: string;
  processSteps: readonly {step: string; title: string; description: string; outcome: string}[];
  benefitsHeading: string;
  benefitsAccent: string;
  benefits: readonly {title: string; text: string}[];
  capabilitiesHeading: string;
  capabilitiesAccent: string;
  capabilitiesPhoto: string;
  capabilitiesPhotoAlt: string;
  capabilities: readonly {title: string; text: string}[];
  capabilityChecklist: readonly string[];
  ctaHeading: string;
  ctaText: string;
  ctaButton: string;
};

export const serviceBlueprints: Record<string, ServiceBlueprint> = {
  'labor-supply': {
    badgeNum: '01',
    heroTitleStart: 'Chủ động nguồn nhân lực.',
    heroTitleAccent: 'Vững vàng mọi kế hoạch sản xuất.',
    heroBadge: 'Cung ứng theo kế hoạch thực tế của nhà máy',
    painEyebrow: 'THẤU HIỂU BÀI TOÁN',
    painHeading: 'Khi nhu cầu sản xuất tăng tốc,',
    painHeadingAccent: 'nguồn nhân lực của bạn đã sẵn sàng?',
    painPoints: [
      {title: 'Thiếu nhân sự đột xuất khi có đơn hàng mới', text: 'Lập phương án tìm nguồn theo đợt và phối hợp bổ sung đúng kế hoạch vận hành.'},
      {title: 'Khó tiếp cận ứng viên phù hợp mùa cao điểm', text: 'Mở rộng kênh truyền thông việc làm rõ ràng, tư vấn điều kiện trước khi phỏng vấn.'},
      {title: 'Biến động lao động ảnh hưởng tiến độ dây chuyền', text: 'Theo sát lịch nhận việc và duy trì đầu mối trao đổi để xử lý kịp thời các thay đổi.'},
      {title: 'Bộ phận tuyển dụng nội bộ quá tải hồ sơ', text: 'Minh Đức Vina đồng hành sàng lọc bước đầu, giúp HR tập trung công tác chuyên môn.'},
    ],
    processHeading: 'Quy trình rõ ràng. Phối hợp xuyên suốt.',
    processAccent: 'Kiểm soát từng giai đoạn.',
    processSteps: [
      {step: 'Bước 01', title: 'Tiếp nhận nhu cầu', description: 'Thu thập vị trí, số lượng, ca làm, điều kiện làm việc, thu nhập tham khảo và thời gian tiếp nhận.', outcome: 'Bản yêu cầu nhân lực thống nhất và rõ điều kiện.'},
      {step: 'Bước 02', title: 'Khảo sát & lập phương án', description: 'Trao đổi đặc thù nhà máy, tuyến xe đưa đón và lộ trình bàn giao theo từng đợt phù hợp.', outcome: 'Kế hoạch tuyển chọn khả thi theo lịch sản xuất.'},
      {step: 'Bước 03', title: 'Huy động mạng lưới', description: 'Triển khai truyền thông tuyển dụng minh bạch tại các khu vực Bắc Ninh, Hải Phòng, Quảng Ninh.', outcome: 'Nguồn ứng viên tiếp cận thông tin chính xác.'},
      {step: 'Bước 04', title: 'Sàng lọc & tư vấn', description: 'Giải thích rõ công việc, ca kíp và yêu cầu an toàn để ứng viên lựa chọn phù hợp trước khi hẹn.', outcome: 'Danh sách ứng viên sẵn sàng trao đổi phỏng vấn.'},
      {step: 'Bước 05', title: 'Tiếp nhận & bàn giao', description: 'Điều phối lịch phỏng vấn, hướng dẫn hồ sơ cơ bản và phối hợp cùng đầu mối nhà máy khi nhận việc.', outcome: 'Đúng người, đúng lịch hẹn theo kế hoạch đã thống nhất.'},
      {step: 'Bước 06', title: 'Theo dõi & tối ưu', description: 'Ghi nhận phản hồi sau tiếp nhận từ doanh nghiệp và người lao động để hoàn thiện các đợt tiếp theo.', outcome: 'Duy trì nhịp phối hợp ổn định và minh bạch.'},
    ],
    benefitsHeading: 'Không chỉ bổ sung nhân lực.',
    benefitsAccent: 'Giúp doanh nghiệp chủ động hơn trong vận hành.',
    benefits: [
      {title: 'Chủ động theo từng đợt', text: 'Bố sung nhân sự đồng bộ với kế hoạch mở rộng chuyền hoặc mùa cao điểm.'},
      {title: 'Giảm tải cho HR nội bộ', text: 'Tiết kiệm thời gian rà soát hồ sơ ban đầu và sắp xếp lịch hẹn.'},
      {title: 'Nguồn lao động đa dạng', text: 'Kết nối ứng viên từ lao động phổ thông đến kỹ thuật vận hành theo yêu cầu.'},
      {title: 'Tiến độ minh bạch', text: 'Thống nhất đầu mối cập nhật thông tin tuyển dụng trong suốt quá trình triển khai.'},
      {title: 'Linh hoạt điều chỉnh', text: 'Trao đổi điều chỉnh tiêu chí và lịch tiếp nhận khi sản lượng nhà máy thay đổi.'},
    ],
    capabilitiesHeading: 'Điều tạo nên khác biệt',
    capabilitiesAccent: 'từ sự phối hợp sát sao cùng doanh nghiệp.',
    capabilitiesPhoto: '/WebMinhDuc/assets/minhduc-v18/industrial-campus.webp',
    capabilitiesPhotoAlt: 'Khuôn viên nhà máy và khu công nghiệp phía Bắc minh họa',
    capabilities: [
      {title: 'Am hiểu đặc thù sản xuất miền Bắc', text: 'Đồng hành cùng nhiều doanh nghiệp sản xuất và FDI tại Bắc Ninh, Hải Phòng, Quảng Ninh.'},
      {title: 'Thông tin tư vấn nhất quán', text: 'Thống nhất ca làm, địa điểm và điều kiện trước khi truyền đạt tới người tìm việc.'},
      {title: 'Phối hợp sát nhịp nhà máy', text: 'Theo dõi từng đợt phỏng vấn và bàn giao nhân sự với đầu mối phụ trách cụ thể.'},
      {title: 'Hỗ trợ đồng bộ người lao động', text: 'Duy trì kênh giải đáp qua Hotline 0364 562 868 và Zalo để giảm bỡ ngỡ ngày đầu nhận việc.'},
      {title: 'Báo cáo tiến độ rõ ràng theo đợt', text: 'Cập nhật tình hình tìm nguồn, lịch hẹn phỏng vấn và số lượng nhận việc để nhà máy chủ động sắp xếp ca.'},
    ],
    capabilityChecklist: [
      'Đối tác nhân sự đồng hành sát kế hoạch',
      'Giải pháp linh hoạt theo nhu cầu nhà máy',
      'Quy trình rõ ràng, trách nhiệm minh bạch',
      'Phù hợp nhiều nhóm ngành sản xuất & kho vận',
    ],
    ctaHeading: 'Đừng để bài toán thiếu hụt nhân lực làm gián đoạn kế hoạch sản xuất.',
    ctaText: 'Chia sẻ yêu cầu tuyển dụng — Minh Đức Vina cùng bạn đánh giá thực tế và đề xuất phương án phù hợp.',
    ctaButton: 'Gửi nhu cầu nhân lực',
  },
  'labor-leasing': {
    badgeNum: '02',
    heroTitleStart: 'Linh hoạt nhân sự theo nhu cầu.',
    heroTitleAccent: 'Tối ưu chi phí vận hành.',
    heroBadge: 'Tư vấn phương án nhân lực theo thời hạn & phạm vi thống nhất',
    painEyebrow: 'THẤU HIỂU BÀI TOÁN',
    painHeading: 'Nhu cầu nhân lực thay đổi liên tục,',
    painHeadingAccent: 'bộ máy quản lý có đang quá tải?',
    painPoints: [
      {title: 'Biến động nhân sự theo đơn hàng, mùa vụ', text: 'Khó cân đối quy mô ca làm khi sản lượng tăng giảm ngắn hạn theo chu kỳ thị trường.'},
      {title: 'Thủ tục hồ sơ, hợp đồng & bảo hiểm nhiều', text: 'Phát sinh áp lực hành chính lên bộ phận nhân sự khi triển khai nhân sự thời hạn.'},
      {title: 'Chấm công, tổng hợp dữ liệu khó kiểm soát', text: 'Cần cơ chế theo dõi dữ liệu công và phối hợp bàn giao ca rõ ràng giữa các đầu mối.'},
      {title: 'Khó dự báo chi phí nhân sự theo giai đoạn', text: 'Cần cấu trúc trao đổi minh bạch ngay từ đầu trước khi thống nhất triển khai.'},
    ],
    processHeading: 'Từ tiếp nhận nhu cầu đến điều phối —',
    processAccent: 'một đầu mối xuyên suốt.',
    processSteps: [
      {step: 'Bước 01', title: 'Tiếp nhận nhu cầu', description: 'Ghi nhận vị trí, thời hạn thuê lại dự kiến, ca làm việc, số lượng và yêu cầu đặc thù.', outcome: 'Yêu cầu sử dụng lao động được thống nhất rõ.'},
      {step: 'Bước 02', title: 'Rà soát điều kiện', description: 'Đối chiếu danh mục công việc, điều kiện pháp lý và phạm vi trách nhiệm của hai bên.', outcome: 'Hồ sơ điều kiện tuân thủ đầy đủ quy định hiện hành.'},
      {step: 'Bước 03', title: 'Ký kết thỏa thuận', description: 'Thống nhất điều khoản phối hợp, đầu mối quản lý, quy trình chấm công và thanh toán.', outcome: 'Phương án triển khai rõ ràng trước khi điều động.'},
      {step: 'Bước 04', title: 'Tuyển chọn & bàn giao', description: 'Sàng lọc, hướng dẫn nội quy an toàn và bàn giao nhân sự đến nơi làm việc theo lịch hẹn.', outcome: 'Nhân sự sẵn sàng hòa nhập vào dây chuyền.'},
      {step: 'Bước 05', title: 'Theo dõi & đối soát', description: 'Phối hợp đầu mối nhà máy theo dõi chuyên cần, chế độ bảo hiểm và đối soát định kỳ.', outcome: 'Vận hành minh bạch, giảm áp lực thủ tục cho doanh nghiệp.'},
      {step: 'Bước 06', title: 'Đánh giá & điều chỉnh', description: 'Rà soát quy mô từng ca theo tiến độ dự án để đề xuất tăng, giảm hoặc kết thúc phù hợp.', outcome: 'Linh hoạt đáp ứng biến động sản xuất.'},
    ],
    benefitsHeading: 'Doanh nghiệp tập trung sản xuất.',
    benefitsAccent: 'Minh Đức Vina phối hợp đồng hành phần quản lý hồ sơ.',
    benefits: [
      {title: 'Linh hoạt quy mô', text: 'Trao đổi điều chỉnh số lượng nhân sự phù hợp mùa vụ và đơn hàng.'},
      {title: 'Giảm thủ tục hành chính', text: 'Hỗ trợ công tác hồ sơ, theo dõi bảo hiểm và đối soát theo phạm vi thống nhất.'},
      {title: 'Một đầu mối phối hợp', text: 'Làm việc qua đầu mối phụ trách xuyên suốt, hạn chế thông tin rời rạc.'},
      {title: 'Chi phí minh bạch', text: 'Cấu trúc đối soát được thỏa thuận rõ theo thời hạn và điều kiện hợp đồng.'},
      {title: 'Tuân thủ quy định', text: 'Xác minh đầy đủ điều kiện ngành nghề và nghĩa vụ theo quy định lao động.'},
    ],
    capabilitiesHeading: 'Triển khai cho thuê lao động rõ ràng',
    capabilitiesAccent: 'với quy trình kiểm soát thực tế.',
    capabilitiesPhoto: '/WebMinhDuc/assets/minhduc-v18/industrial-campus.webp',
    capabilitiesPhotoAlt: 'Khuôn viên nhà máy và khu công nghiệp phía Bắc minh họa',
    capabilities: [
      {title: 'Rà soát tính pháp lý rõ ràng', text: 'Trao đổi và cung cấp thông tin pháp lý liên quan dịch vụ trước khi triển khai.'},
      {title: 'Kinh nghiệm vận hành tại nhà máy', text: 'Am hiểu đặc thù sản xuất nhiều ca/kíp trong khu công nghiệp miền Bắc.'},
      {title: 'Đầu mối giám sát trực tiếp', text: 'Phối hợp thường xuyên cùng quản lý xưởng để xử lý các phát sinh nhân sự.'},
      {title: 'Mạng lưới chi nhánh 03 tỉnh trọng điểm', text: 'Triển khai thuận tiện tại Bắc Ninh, Hải Phòng và Quảng Ninh.'},
      {title: 'Quy trình đối soát minh bạch', text: 'Tổng hợp dữ liệu chuyên cần, ca kíp và phản hồi tại xưởng rõ ràng qua một đầu mối thống nhất.'},
    ],
    capabilityChecklist: [
      'Phương án nhân sự theo ca kíp linh hoạt',
      'Xác minh điều kiện & trách nhiệm trước khi ký',
      'Đồng hành đối soát rõ ràng, hiệu quả',
      'Phù hợp doanh nghiệp sản xuất & FDI',
    ],
    ctaHeading: 'Cần thêm nhân lực linh hoạt mà không tăng áp lực hành chính?',
    ctaText: 'Minh Đức Vina sẵn sàng trao đổi phương án phù hợp với quy mô và kế hoạch vận hành của doanh nghiệp.',
    ctaButton: 'Yêu cầu tư vấn phương án',
  },
  recruitment: {
    badgeNum: '03',
    heroTitleStart: 'Tìm đúng người cho vị trí quan trọng.',
    heroTitleAccent: 'Nâng cao chất lượng tuyển chọn.',
    heroBadge: 'Quản lý · Kỹ thuật viên · Lao động có tay nghề',
    painEyebrow: 'THẤU HIỂU BÀI TOÁN',
    painHeading: 'Vị trí then chốt bỏ trống',
    painHeadingAccent: 'ảnh hưởng trực tiếp đến tiến độ vận hành.',
    painPoints: [
      {title: 'Ứng viên tay nghề cao ít, khó tiếp cận', text: 'Chủ động rà soát mạng lưới ứng viên có kinh nghiệm thực tế phù hợp từng vị trí.'},
      {title: 'Nhiều hồ sơ nhưng chưa sát yêu cầu kỹ thuật', text: 'Sàng lọc và trao đổi chuyên môn bước đầu trước khi gửi hồ sơ đến bộ phận kỹ thuật.'},
      {title: 'Quá trình phỏng vấn kéo dài nhiều vòng', text: 'Quy trình đánh giá tiêu chí rõ ràng giúp thống nhất lịch trao đổi gọn gàng hơn.'},
      {title: 'Cần nhân sự hiểu môi trường nhà máy FDI', text: 'Ưu tiên ứng viên từng vận hành dây chuyền, cơ điện, QA/QC và quản lý sản xuất.'},
    ],
    processHeading: 'Tuyển đúng người cần',
    processAccent: 'một quy trình chặt chẽ từ đầu đến cuối.',
    processSteps: [
      {step: 'Bước 01', title: 'Xác định nhu cầu', description: 'Làm rõ mô tả công việc, năng lực kỹ thuật, yêu cầu ngoại ngữ và đãi ngộ dự kiến.', outcome: 'Chân dung vị trí tuyển dụng được thống nhất.'},
      {step: 'Bước 02', title: 'Lập kế hoạch tìm kiếm', description: 'Khoanh vùng ngành nghề tương đồng và kênh tiếp cận ứng viên có tay nghề phù hợp.', outcome: 'Chiến lược tìm nguồn theo đúng tiêu chí kỹ năng.'},
      {step: 'Bước 03', title: 'Tìm kiếm & tiếp cận', description: 'Trao đổi bảo mật với các ứng viên tiềm năng về bối cảnh vị trí và cơ hội phát triển.', outcome: 'Tập hợp danh sách ứng viên phù hợp quan tâm.'},
      {step: 'Bước 04', title: 'Sàng lọc & đánh giá', description: 'Kiểm tra kinh nghiệm thực tế, thái độ nghề nghiệp và sự phù hợp văn hóa nhà máy.', outcome: 'Hồ sơ shortlist kèm nhận xét chi tiết từng ứng viên.'},
      {step: 'Bước 05', title: 'Phỏng vấn & đề nghị', description: 'Điều phối lịch phỏng vấn kỹ thuật cùng trưởng bộ phận và hỗ trợ trao đổi điều kiện.', outcome: 'Hai bên thống nhất đề nghị và lịch nhận việc.'},
      {step: 'Bước 06', title: 'Đồng hành hội nhập', description: 'Giữ liên hệ trong giai đoạn đầu tiếp nhận để hỗ trợ quá trình thích nghi công việc mới.', outcome: 'Ổn định vị trí then chốt lâu dài.'},
    ],
    benefitsHeading: 'Không chỉ giới thiệu hồ sơ.',
    benefitsAccent: 'Giúp doanh nghiệp lựa chọn đúng người phù hợp.',
    benefits: [
      {title: 'Tiếp cận ứng viên phù hợp', text: 'Tìm kiếm ứng viên có kinh nghiệm tay nghề ngoài các kênh đăng tin phổ thông.'},
      {title: 'Tiết kiệm thời gian phỏng vấn', text: 'Bộ phận kỹ thuật chỉ trao đổi cùng những hồ sơ đã được sàng lọc bước đầu.'},
      {title: 'Tiêu chí đánh giá rõ ràng', text: 'Đối chiếu sát sao kỹ năng thực tế với mô tả vị trí doanh nghiệp yêu cầu.'},
      {title: 'Bảo mật thông tin', text: 'Thông tin tuyển dụng và hồ sơ ứng viên được xử lý cẩn trọng, riêng tư.'},
      {title: 'Một đầu mối chuyên trách', text: 'Chuyên viên theo sát từ lúc tiếp nhận chân dung vị trí đến khi ứng viên nhận việc.'},
    ],
    capabilitiesHeading: 'Tuyển dụng nhân sự chuyên môn',
    capabilitiesAccent: 'cần hiểu cả doanh nghiệp lẫn ứng viên.',
    capabilitiesPhoto: '/WebMinhDuc/assets/editorial/business-team.webp',
    capabilitiesPhotoAlt: 'Đội ngũ Minh Đức Vina trao đổi đánh giá hồ sơ chuyên môn',
    capabilities: [
      {title: 'Phân loại rõ kỹ năng & tay nghề', text: 'Tập trung nhóm kỹ thuật bảo trì, vận hành CNC/PLC, QC/QA, trưởng ca và quản lý khối sản xuất.'},
      {title: 'Am hiểu môi trường doanh nghiệp FDI', text: 'Nắm bắt tiêu chuẩn tác phong, ngoại ngữ và yêu cầu quy trình tại khu công nghiệp.'},
      {title: 'Mạng lưới ứng viên rộng khắp phía Bắc', text: 'Kết nối ứng viên tay nghề tại Bắc Ninh, Hải Phòng, Quảng Ninh và các tỉnh lân cận.'},
      {title: 'Quy trình phản hồi minh bạch', text: 'Cập nhật tiến độ sàng lọc thường xuyên cho bộ phận nhân sự và lãnh đạo.'},
      {title: 'Theo sát giai đoạn thử việc ban đầu', text: 'Giữ trao đổi cùng quản lý trực tiếp và ứng viên sau nhận việc để kịp thời tháo gỡ vướng mắc phát sinh.'},
    ],
    capabilityChecklist: [
      'Gợi ý ứng viên sát yêu cầu thực tế',
      'Tiêu chí kỹ năng được thống nhất rõ',
      'Bảo mật thông tin tuyển dụng',
      'Đồng hành trong giai đoạn nhận việc',
    ],
    ctaHeading: 'Đang tìm kiếm nhân sự kỹ thuật hoặc quản lý then chốt?',
    ctaText: 'Chia sẻ tiêu chí vị trí cùng Minh Đức Vina để trao đổi kế hoạch tìm kiếm và đánh giá ứng viên phù hợp.',
    ctaButton: 'Yêu cầu tìm kiếm nhân sự',
  },
  'college-admissions': {
    badgeNum: '04',
    heroTitleStart: 'Định hướng ngành học rõ ràng.',
    heroTitleAccent: 'Kết nối lộ trình học tập phù hợp.',
    heroBadge: 'Chính quy & Đào tạo từ xa',
    painEyebrow: 'ĐỒNG HÀNH CÙNG NGƯỜI HỌC',
    painHeading: 'Tìm hiểu rõ hình thức học,',
    painHeadingAccent: 'hồ sơ và điều kiện trước khi đăng ký.',
    painPoints: [
      {title: 'Chưa rõ sự khác biệt giữa Chính quy & Từ xa', text: 'Cung cấp thông tin so sánh khách quan về lịch học, yêu cầu có mặt và tự học.'},
      {title: 'Người đang đi làm băn khoăn thời gian học', text: 'Gợi ý cách sắp xếp khung giờ học trực tuyến hoặc tập trung theo ca làm việc.'},
      {title: 'Chưa nắm đầy đủ giấy tờ hồ sơ cần xác minh', text: 'Hướng dẫn chuẩn bị danh sách giấy tờ cơ bản để đối chiếu cùng bộ phận tuyển sinh.'},
      {title: 'Cần xác nhận học phí & văn bằng chính thức', text: 'Nhắc người học xác nhận trực tiếp mọi thông tin đào tạo với trường trước khi nộp.'},
    ],
    processHeading: '4 bước tìm hiểu lộ trình học tập',
    processAccent: 'rõ ràng và chủ động.',
    processSteps: [
      {step: 'Bước 01', title: 'Tìm hiểu chương trình', description: 'Xem các ngành và hình thức Chính quy hoặc Từ xa được giới thiệu trên trang Tuyển sinh.', outcome: 'Khoanh vùng lĩnh vực phù hợp định hướng cá nhân.'},
      {step: 'Bước 02', title: 'Chọn hình thức học', description: 'Cân nhắc quỹ thời gian làm việc hiện tại để chọn lịch học tập trung hay từ xa.', outcome: 'Xác định hình thức học tập phù hợp nhất.'},
      {step: 'Bước 03', title: 'Gửi câu hỏi tư vấn', description: 'Đặt câu hỏi qua biểu mẫu tư vấn tuyển sinh (F05) để trao đổi thông tin cần làm rõ.', outcome: 'Danh sách câu hỏi được giải đáp cụ thể.'},
      {step: 'Bước 04', title: 'Chuẩn bị & xác nhận', description: 'Chuẩn bị hồ sơ tham khảo (F06) và xác nhận điều kiện, học phí trực tiếp với đơn vị đào tạo.', outcome: 'Sẵn sàng hoàn tất bước đăng ký chính thức.'},
    ],
    benefitsHeading: 'Thông tin minh bạch',
    benefitsAccent: 'cho quyết định học tập vững chắc.',
    benefits: [
      {title: 'Rõ hình thức đào tạo', text: 'Tách bạch lộ trình học Chính quy và Đào tạo Từ xa ngay từ đầu.'},
      {title: 'Phù hợp người đang đi làm', text: 'Hỗ trợ tra cứu định hướng học tập song song công việc hiện tại.'},
      {title: 'Hướng dẫn hồ sơ gọn gàng', text: 'Biết trước các giấy tờ thường cần đối chiếu khi đăng ký xét tuyển.'},
      {title: 'Kết nối đúng biểu mẫu', text: 'Chuyển tiếp trực tiếp tới cổng Tư vấn (F05) và Hồ sơ đăng ký (F06).'},
      {title: 'Minh bạch nguồn thông tin', text: 'Luôn khuyến nghị xác minh học phí, lịch thi trực tiếp với đơn vị đào tạo.'},
    ],
    capabilitiesHeading: 'Phân tích điều kiện học tập',
    capabilitiesAccent: 'theo nhu cầu thực tế của người học.',
    capabilitiesPhoto: '/WebMinhDuc/assets/minhduc-working-60s.webp',
    capabilitiesPhotoAlt: 'Cán bộ tư vấn Minh Đức trao đổi thông tin hồ sơ tuyển sinh',
    capabilities: [
      {title: 'Tư vấn lộ trình vừa học vừa làm', text: 'Giúp công nhân, kỹ thuật viên cân đối lịch làm ca và kế hoạch nâng cao trình độ.'},
      {title: 'Cung cấp câu hỏi kiểm chứng cần thiết', text: 'Gợi ý các câu hỏi quan trọng về lịch thi, tín chỉ và thực hành trước khi quyết định.'},
      {title: 'Thao tác trực tuyến tiện lợi', text: 'Người học có thể gửi yêu cầu tư vấn (F05) hoặc thử hồ sơ (F06) ngay trên cổng Tuyển sinh.'},
      {title: 'Không phát sinh cam kết sai thực tế', text: 'Prototype minh họa rõ phạm vi tư vấn, chưa thay thế thông báo tuyển sinh của từng trường.'},
    ],
    capabilityChecklist: [
      'Đa dạng hình thức Chính quy & Từ xa',
      'Thông tin minh họa rõ ràng, không gây hiểu nhầm',
      'Hướng dẫn hồ sơ từng bước cụ thể',
      'Xác nhận trực tiếp với đơn vị đào tạo',
    ],
    ctaHeading: 'Sẵn sàng tìm hiểu chương trình Cao đẳng & Đại học phù hợp?',
    ctaText: 'Khám phá danh sách chương trình mẫu hoặc trải nghiệm ngay hai biểu mẫu Tư vấn (F05) và Hồ sơ (F06).',
    ctaButton: 'Khám phá chương trình tuyển sinh',
  },
  'hr-consulting': {
    badgeNum: '05',
    heroTitleStart: 'Chuẩn hóa bộ máy vận hành.',
    heroTitleAccent: 'Setup tổ chức & phần mềm quản trị.',
    heroBadge: 'Tư vấn tổ chức · Quy trình · Phần mềm doanh nghiệp',
    painEyebrow: 'HIỆN TRẠNG DOANH NGHIỆP',
    painHeading: 'Doanh nghiệp tăng trưởng nhanh,',
    painHeadingAccent: 'hệ thống quản trị đã theo kịp quy mô?',
    painPoints: [
      {title: 'Vận hành còn phụ thuộc cảm tính', text: 'Thiếu sơ đồ tổ chức và quy chuẩn phối hợp rõ ràng giữa các phòng ban.'},
      {title: 'Chồng chéo phân quyền & trách nhiệm', text: 'Khó xác định đầu mối chịu trách nhiệm chính khi phát sinh sự cố vận hành.'},
      {title: 'Dữ liệu nhân sự, chấm công & tài chính phân tán', text: 'Phải nhập lại thủ công qua nhiều tệp rời rạc, khó tổng hợp báo cáo kịp thời.'},
      {title: 'Khó mở rộng hoặc chuyển giao quy trình', text: 'Khi tuyển thêm nhân sự hoặc mở chi nhánh mới, bộ máy mất nhiều thời gian thích nghi.'},
      {title: 'Chi phí vận hành tăng nhưng thiếu kiểm soát', text: 'Khó đo lường hiệu quả sử dụng nguồn lực và chi phí từng khâu theo kỳ.'},
    ],
    processHeading: 'Lộ trình đồng hành rõ ràng —',
    processAccent: 'từng bước chuẩn hóa.',
    processSteps: [
      {step: 'Bước 01', title: 'Khảo sát hiện trạng', description: 'Lắng nghe mục tiêu kinh doanh, rà soát cơ cấu nhân sự, quy trình làm việc và công cụ sẵn có.', outcome: 'Bức tranh điểm nghẽn vận hành hiện tại.'},
      {step: 'Bước 02', title: 'Làm rõ mục tiêu & phạm vi', description: 'Xác định các bộ phận ưu tiên chuẩn hóa: Nhân sự, Quy trình, Marketing hay Tài chính.', outcome: 'Phạm vi cải tiến và lộ trình thực hiện.'},
      {step: 'Bước 03', title: 'Thiết kế phương án tổ chức', description: 'Đề xuất cấu trúc phòng ban, mô tả công việc, phân quyền và lựa chọn phần mềm phù hợp.', outcome: 'Bộ khung tổ chức & tiêu chí công cụ thống nhất.'},
      {step: 'Bước 04', title: 'Hướng dẫn chuyển giao', description: 'Phối hợp đội ngũ nội bộ làm quen quy trình mới và thiết lập dữ liệu vận hành mẫu.', outcome: 'Nhân sự nắm rõ quy trình phối hợp liên phòng ban.'},
      {step: 'Bước 05', title: 'Theo dõi & tối ưu', description: 'Rà soát mức độ vận hành thực tế sau triển khai để điều chỉnh các khâu chưa thông suốt.', outcome: 'Hệ thống vận hành gọn gàng, giảm nhập liệu lặp.'},
      {step: 'Bước 06', title: 'Đánh giá mở rộng', description: 'Cập nhật tiêu chuẩn mới khi doanh nghiệp tăng quy mô nhân sự hoặc mở rộng địa bàn.', outcome: 'Nền tảng sẵn sàng cho giai đoạn tăng trưởng tiếp theo.'},
    ],
    benefitsHeading: 'Đối tượng doanh nghiệp phù hợp',
    benefitsAccent: 'cho lộ trình chuẩn hóa quản trị.',
    benefits: [
      {title: 'Chủ doanh nghiệp muốn chuẩn hóa quản trị', text: 'Chuyển dịch từ điều hành thủ công sang cơ chế rõ vai trò và báo cáo.'},
      {title: 'Doanh nghiệp đang mở rộng quy mô', text: 'Tăng nhanh nhân sự hoặc phòng ban và cần chuẩn hóa quy trình liên kết.'},
      {title: 'Doanh nghiệp cần rà soát lại cơ cấu', text: 'Khắc phục tình trạng chồng chéo nhiệm vụ và thiếu đồng bộ dữ liệu.'},
      {title: 'Doanh nghiệp mới thiết lập đội ngũ', text: 'Xây dựng nền tảng mô tả công việc, chấm công và công cụ ngay từ đầu.'},
      {title: 'Đội ngũ HR & Vận hành nội bộ', text: 'Cần tài liệu quy trình và phần mềm giảm thao tác nhập liệu thủ công.'},
    ],
    capabilitiesHeading: 'Phạm vi đồng hành đa lĩnh vực',
    capabilitiesAccent: 'theo thực tế từng doanh nghiệp.',
    capabilitiesPhoto: '/WebMinhDuc/assets/minhduc-working-60s.webp',
    capabilitiesPhotoAlt: 'Hình minh họa buổi tư vấn thiết lập cơ cấu tổ chức và quy trình vận hành doanh nghiệp',
    capabilities: [
      {title: 'Tư vấn thực tế, bám sát quy mô', text: 'Không áp đặt mô hình cồng kềnh; tập trung đúng khâu doanh nghiệp đang vướng mắc.'},
      {title: 'Kết hợp con người và công cụ', text: 'Vừa làm rõ mô tả công việc, vừa đánh giá phần mềm hỗ trợ nhập liệu và theo dõi.'},
      {title: 'Khảo sát minh bạch trước khi triển khai', text: 'Phạm vi công việc và báo giá được xác định rõ dựa trên khảo sát thực tế.'},
      {title: 'Minh bạch phạm vi tư vấn', text: 'Tư vấn quản trị tổng quát, không thay thế tư vấn pháp lý hay kiểm toán chuyên biệt.'},
    ],
    capabilityChecklist: [
      'Chuẩn hóa 5 trụ cột quản trị cốt lõi',
      'Giảm khâu nhập lại dữ liệu rời rạc',
      'Xây dựng mô tả công việc & phân quyền rõ ràng',
      'Báo giá theo khảo sát phạm vi thực tế',
    ],
    ctaHeading: 'Kết nối cùng đội ngũ Minh Đức để tháo gỡ điểm nghẽn vận hành.',
    ctaText: 'Để lại thông tin hiện trạng doanh nghiệp để được trao đổi giải pháp thiết lập tổ chức và phần mềm phù hợp.',
    ctaButton: 'Nhận tư vấn khảo sát',
  },
};

export const setupCapabilityProofs = [
  {
    title: 'Khảo sát thực tế trước khi thiết lập',
    subtitle: 'Bám sát hiện trạng nhà máy & doanh nghiệp',
    text: 'Minh Đức Vina làm việc trực tiếp cùng bộ phận nhân sự và vận hành để nhận diện đúng nút thắt trước khi đề xuất sơ đồ tổ chức hoặc phần mềm.',
  },
  {
    title: 'Đồng bộ quy trình liên phòng ban',
    subtitle: 'Kết nối Nhân sự · Kinh doanh · Tài chính',
    text: 'Thống nhất biểu mẫu, mô tả công việc và phân quyền xử lý để giảm thao tác nhập lại dữ liệu rời rạc giữa các nhóm.',
  },
  {
    title: 'Chuyển giao gọn & hỗ trợ điều chỉnh',
    subtitle: 'Minh bạch phạm vi & tiến độ triển khai',
    text: 'Phạm vi tư vấn và hướng dẫn sử dụng được thống nhất thành từng chặng rõ ràng, không tạo thêm thủ tục nặng nề cho đội ngũ hiện tại.',
  },
] as const;

export const setupPackages = [
  {
    name: 'Gói Nhân sự',
    tagline: 'Chuẩn hóa bộ khung con người & chính sách',
    items: [
      'Rà soát cơ cấu tổ chức & phân quyền',
      'Xây dựng mô tả công việc theo vị trí',
      'Quy trình tuyển dụng & tiếp nhận nhân sự',
      'Khung chính sách lương thưởng tham khảo',
      'Quy trình phối hợp công việc giữa các bộ phận',
    ],
  },
  {
    name: 'Gói Basic Vận hành',
    tagline: 'Thiết lập quy trình nền tảng & báo cáo',
    items: [
      'Hệ thống báo cáo định kỳ cho Ban Lãnh đạo',
      'Sơ đồ vận hành luồng công việc cốt lõi',
      'Phương pháp lập kế hoạch & theo dõi tiến độ',
      'Chuẩn hóa kiểm soát tài liệu nội bộ',
      'Đánh giá nhu cầu phần mềm văn phòng cơ bản',
    ],
  },
  {
    name: 'Gói Sale & Marketing',
    tagline: 'Đồng bộ quy trình kinh doanh & truyền thông',
    items: [
      'Chuẩn hóa quy trình tiếp nhận khách hàng',
      'Phối hợp chăm sóc & theo dõi phản hồi',
      'Khung báo cáo hiệu quả kênh tiếp cận',
      'Đào tạo quy trình làm việc nhóm kinh doanh',
      'Cấu trúc tài liệu giới thiệu năng lực chuẩn',
    ],
  },
  {
    name: 'Gói Tài chính — Kế toán',
    tagline: 'Minh bạch số liệu & luồng kiểm soát chi phí',
    items: [
      'Chuẩn hóa quy trình tập hợp chứng từ nội bộ',
      'Khung theo dõi dòng tiền & chi phí định kỳ',
      'Phối hợp kiểm soát công nợ & kho vật tư',
      'Lập cẩm nang hạch toán và bàn giao nghiệp vụ',
      'Định hướng lựa chọn phần mềm kế toán phù hợp',
    ],
  },
] as const;
