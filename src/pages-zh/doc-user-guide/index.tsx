import { A, Callout, H2 } from '@/components/doc'

export const title = '使用指南'

export default function Page() {
  return (
    <>
      <h1 id="user-guide">使用指南</h1>

      <Callout type="Note">
        <ul>
          <li>
            建議準備兩台獨立的機器：一台專門執行 <A href="https://free5gc.org/">free5GC</A>，另一台執行
            free-ran-ue。
          </li>

          <li>
            此外，free-ran-ue 也提供以 namespace 實現的單機方案。詳細資訊請參考{' '}
            <A href="#namespace">Namespace</A> 章節。
          </li>

          <li>
            另一個選擇是將 <A href="#quick-start">frush</A> 與 <A href="https://free5gc.org/">free5GC</A>{' '}
            執行在同一台主機上，方便測試基本連線。
          </li>
        </ul>
      </Callout>

      <H2 id="basic-usage">基本使用</H2>

      <ul>
        <li>
          <A href="/doc-user-guide/01-free5gc/">free5GC</A>
        </li>

        <li>
          <A href="/doc-user-guide/02-free-ran-ue/">free-ran-ue</A>
        </li>

        <li>
          <A href="/doc-user-guide/07-console/">Console</A>
        </li>

        <li>
          <A href="/doc-user-guide/04-logger-level/">Log 等級</A>
        </li>
      </ul>

      <H2 id="quick-start">快速開始</H2>

      <ul>
        <li>
          <A href="/doc-user-guide/13-frush/">frush</A>
        </li>
      </ul>

      <H2 id="advanced-feature">進階功能</H2>

      <ul>
        <li>
          <A href="/doc-user-guide/05-static-nrdc/">Static NR-DC</A>
        </li>

        <li>
          <A href="/doc-user-guide/08-dynamic-nrdc/">Dynamic NR-DC</A>
        </li>

        <li>
          <A href="/doc-user-guide/15-xn-handover/">Xn Handover</A>
        </li>

        <li>
          <A href="/doc-user-guide/17-n2-handover/">N2 Handover</A>
        </li>

        <li>
          <A href="/doc-user-guide/12-multi-ue/">多個 UE</A>
        </li>
      </ul>

      <H2 id="namespace">Namespace</H2>

      <ul>
        <li>
          <A href="/doc-user-guide/03-namespace-free-ran-ue/">free-ran-ue（Namespace）</A>
        </li>

        <li>
          <A href="/doc-user-guide/06-namespace-static-nrdc/">Static NR-DC（Namespace）</A>
        </li>

        <li>
          <A href="/doc-user-guide/09-namespace-dynamic-nrdc/">Dynamic NR-DC（Namespace）</A>
        </li>

        <li>
          <A href="/doc-user-guide/16-namespace-xn-handover/">Xn Handover（Namespace）</A>
        </li>

        <li>
          <A href="/doc-user-guide/18-namespace-n2-handover/">N2 Handover（Namespace）</A>
        </li>
      </ul>

      <H2 id="docker">Docker</H2>

      <ul>
        <li>
          <A href="/doc-user-guide/10-docker/">Docker 部署</A>
        </li>

        <li>
          <A href="/doc-user-guide/11-docker-ulcl/">Docker ULCL 部署</A>
        </li>
      </ul>

      <H2 id="kubernetes">Kubernetes</H2>

      <ul>
        <li>
          <A href="/doc-user-guide/14-helm/">Helm 部署</A>
        </li>
      </ul>
    </>
  )
}
