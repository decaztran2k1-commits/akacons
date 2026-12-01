import { CmsContactSubmissions } from '@/components/cms-contact-submissions';
import { CmsNavigation } from '@/components/cms-navigation';

export default function CmsRequestsPage() {
  return <main className="cms-page"><header className="cms-header compact"><div><p>KHÁCH HÀNG TIỀM NĂNG</p><h1>Yêu cầu tư vấn</h1><span>Thông tin được gửi từ các form trên website.</span></div></header><CmsNavigation /><CmsContactSubmissions /></main>;
}
