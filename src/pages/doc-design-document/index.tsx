import { A, Callout, H2, H3, Img } from '@/components/doc'
import img0 from '@/assets/images/free-ran-ue-architecture.png'
import img1 from '@/assets/images/free-ran-ue-architecture-dc.png'

export const title = 'Design Document'

export default function Page() {
  return (
    <>
      <h1 id="design-document">Design Document</h1>

      <Callout type="Note">
        <p>Here will give the details about implementations of free-ran-ue.</p>
      </Callout>

      <H2 id="general-design-architecture">General Design Architecture</H2>

      <H3 id="basic-architecture">Basic Architecture</H3>

      <p>
        <Img src={img0} alt="free-ran-ue-architecture" />
      </p>

      <p>Both control plane and data plane connections exist among the core network, RAN, and UE.</p>

      <H3 id="new-radio-dual-connectivity-architecture">New Radio-Dual Connectivity Architecture</H3>

      <p>
        <Img src={img1} alt="free-ran-ue-architecture-dc" />
      </p>

      <p>
        For dual connection, there will be addition data plane connections from core network to UE via RAN.
      </p>

      <H2 id="detail-documents">Detail Documents</H2>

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
