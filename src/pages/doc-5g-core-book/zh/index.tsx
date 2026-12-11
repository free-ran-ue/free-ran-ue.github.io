import { A, Callout, H2 } from '@/components/doc'

export const title = '5G 核心網輕鬆學：free5GC 與 RAN/UE 模擬器'

export default function Page() {
  return (
    <>
      <h1 id="5g-核心網輕鬆學free5gc-與-ranue-模擬器">5G 核心網輕鬆學：free5GC 與 RAN/UE 模擬器</h1>

      <Callout type="Important">
        <p>歡迎來到《5G Core Book》！</p>

        <p>
          本書會用最有效率的方式帶領讀者搞懂 <strong>5G 核心網路</strong>、<strong>部署 free5GC</strong>{' '}
          以及打造自己的 <strong>RAN/UE 模擬器</strong>！讓即使是新手小白也可以成為走在科技前端的 5G
          核心網路大師！
        </p>
      </Callout>

      <H2 id="為什麼會有這本書">為什麼會有這本書？</H2>

      <p>
        筆者在剛踏入 5G
        領域時，總覺得整個世界非常抽象。標準文件裡充滿了大量介面、程序與縮寫：AMF、SMF、UPF、N1/N2/N3、PDU
        Session……
      </p>

      <p>對於許多初學者而言，在閱讀 3GPP 規格或試圖理解投影片時，往往會遇到幾個共同的痛點：</p>

      <ul>
        <li>
          <strong>名詞縮寫太多</strong>：看到一長串縮寫，卻很難立即對應到它們的功能。
        </li>

        <li>
          <strong>概念太抽象</strong>：知道網元名稱，卻無法連結到實際封包與真實流程。
        </li>

        <li>
          <strong>3GPP 協定過於龐大</strong>：規格內容極其詳細且複雜，讓人難以找到下手點。
        </li>
      </ul>

      <p>
        因此，筆者希望透過最簡單、最直觀、最實作導向的方式，帶領讀者進入 5G 的世界，並一步步實現屬於自己的 5G
        核心網路環境。
      </p>
      <hr />
      <H2 id="這本書的內容適合誰">這本書的內容適合誰？</H2>

      <ul>
        <li>
          <strong>剛入門 5G 的學生或工程師</strong>，需要一個有脈絡的學習路線。
        </li>

        <li>
          <strong>已經了解 4G/EPC</strong>，想搞懂 5GC 新增了什麼、改了什麼。
        </li>

        <li>
          <strong>對 free5GC 有興趣</strong>，想看懂實作架構與各模組的角色。
        </li>

        <li>
          <strong>想要一套可重現的 5G 環境</strong>，包含核心網與 RAN/UE 模擬器。
        </li>
      </ul>

      <p>
        不需要一開始就很熟 3GPP 規格，但如果你有基本的網路（IP/TCP/UDP）、Linux 操作、Docker 或 Kubernetes
        經驗，會讀得更順！
      </p>
      <hr />
      <H2 id="本書的結構與閱讀建議">本書的結構與閱讀建議</H2>

      <p>本系列大致分為四個部分（可依需求跳讀）：</p>

      <ul>
        <li>
          <p>
            <A href="/doc-5g-core-book/zh/part1-history/chapter1/">
              <strong>Part I — 5G 核心網路的基礎與演進背景</strong>
            </A>
          </p>

          <p>從 4G EPC 到 5G Core 的演變、3GPP 對 5GC 的整體視角，幫你建立大地圖。</p>
        </li>

        <li>
          <p>
            <A href="/doc-5g-core-book/zh/part2-free5gc/chapter3/">
              <strong>Part II — free5GC 全架構深度解析</strong>
            </A>
          </p>

          <p>逐一拆解 AMF、SMF、UPF 等核心網元，對照實際模組與流程。</p>
        </li>

        <li>
          <p>
            <A href="/doc-5g-core-book/zh/part3-deploy/chapter8/">
              <strong>Part III — free5GC 實戰部署與常見問題</strong>
            </A>
          </p>

          <p>從單機環境到多節點、多 UPF 的部署模式（docker / k8s），並整理常見坑與排錯思路。</p>
        </li>

        <li>
          <p>
            <A href="/doc-5g-core-book/zh/part4-free-ran-ue/chapter11/">
              <strong>Part IV — free-ran-ue 模擬器</strong>
            </A>
          </p>

          <p>說明為什麼需要 RAN/UE 模擬器、free-ran-ue 的設計理念，以及如何與 free5GC 整合與進行實驗。</p>
        </li>
      </ul>

      <p>
        <strong>如果你是第一次接觸 5G：</strong>
      </p>

      <ol>
        <li>
          建議先完整看完 <strong>Part I</strong>，建立整體架構概念。
        </li>

        <li>
          再依興趣選擇 <strong>Part II / Part III</strong> 做深入或實作。
        </li>

        <li>
          最後閱讀 <strong>Part IV</strong>，用 free-ran-ue 實際跑一輪 End-to-End 測試。
        </li>
      </ol>
      <hr />
      <H2 id="實驗環境與開源專案">實驗環境與開源專案</H2>

      <p>本系列會大量使用以下開源專案：</p>

      <ul>
        <li>
          <p>
            <strong>free5GC</strong>：開源 5G Core 專案
          </p>

          <p>
            官方網站與原始碼請參考 <A href="https://www.free5gc.org/">free5GC 官方資源</A> 與其 GitHub。
          </p>
        </li>

        <li>
          <p>
            <strong>free-ran-ue</strong>：本專案提供的 RAN/UE 模擬器
          </p>

          <p>
            原始碼與文件位於 <A href="https://github.com/free-ran-ue/free-ran-ue">GitHub</A>。
          </p>
        </li>
      </ul>

      <p>文中所有實驗步驟都盡量做到：</p>

      <ul>
        <li>
          <strong>可重現</strong>：同樣的指令與設定，你也能在自己的環境跑起來。
        </li>

        <li>
          <strong>逐步解釋</strong>：不只給指令，也說明為什麼要這樣做、背後對應到哪個網元或流程。
        </li>
      </ul>
    </>
  )
}
