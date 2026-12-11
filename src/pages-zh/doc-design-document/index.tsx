import { A, Callout, H2, H3, Img } from '@/components/doc'
import img0 from '@/assets/images/free-ran-ue-architecture.png'
import img1 from '@/assets/images/free-ran-ue-architecture-dc.png'

export const title = '設計文件'

export default function Page() {
  return (
    <>
      <h1 id="design-document">設計文件</h1>

      <Callout type="Note">
        <p>本章節說明 free-ran-ue 的實作細節。</p>
      </Callout>

      <H2 id="general-design-architecture">整體設計架構</H2>

      <H3 id="basic-architecture">基本架構</H3>

      <p>
        <Img src={img0} alt="free-ran-ue-architecture" />
      </p>

      <p>核心網路、RAN 與 UE 之間同時存在控制平面與資料平面的連線。</p>

      <H3 id="new-radio-dual-connectivity-architecture">New Radio-Dual Connectivity 架構</H3>

      <p>
        <Img src={img1} alt="free-ran-ue-architecture-dc" />
      </p>

      <p>在雙連線（dual connection）的情況下，核心網路經由 RAN 到 UE 之間會多出額外的資料平面連線。</p>

      <H2 id="detail-documents">詳細文件</H2>

      <ol>
        <li>
          <A href="/doc-design-document/01-userspace-gtp-u/">Userspace GTP-U</A>
        </li>

        <li>
          <A href="/doc-design-document/02-gnb/">gNB(RAN)</A>
        </li>

        <li>
          <A href="/doc-design-document/03-ue/">UE</A>
        </li>

        <li>
          <A href="/doc-design-document/04-static-nr-dc/">Static NR-DC</A>
        </li>

        <li>
          <A href="/doc-design-document/05-dynamic-nr-dc/">Dynamic NR-DC</A>
        </li>

        <li>
          <A href="/doc-design-document/06-xn-handover/">Xn Handover</A>
        </li>

        <li>
          <A href="/doc-design-document/07-n2-handover/">N2 Handover</A>
        </li>
      </ol>
    </>
  )
}
