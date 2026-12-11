import { Callout, H2, Img } from '@/components/doc'
import img0 from '@/assets/images/book/part2/n3.png'
import img1 from '@/assets/images/book/part2/atsss.png'

export const title = '第 7 章：非 3GPP 接入'

export default function Page() {
  return (
    <>
      <h1 id="第-7-章非-3gpp-接入">第 7 章：非 3GPP 接入</h1>

      <p>
        在 5G 核心網路的系統中，除了一般的 3GPP 接入以外，為了結合現有的常見網路架構，規格書中還特別定義了
        <strong>非 3GPP 接入</strong>的功能，簡單來說就是可以<strong>透過 WiFi 的方式接入 5G 核心網路</strong>
        。
      </p>

      <p>
        在 3GPP 中又將 WiFi 的接入功能分為**可信任（TNGF）<strong>與</strong>
        不可信任（N3IWF）**兩種（如下圖所示），接下來我們將分別介紹這兩種的接入方式與功能。實務上，這兩種接入都會在
        UE 與 5GC 之間再加上一層{' '}
        <strong>非 3GPP Access Network（AN，例如 Wi‑Fi AP + 匯聚交換器/IP 網路）+ TNGF / N3IWF</strong>{' '}
        的組合，你可以把這個組合視為「對 5GC 來說的另一種 RAN」。
      </p>

      <p>
        <Img src={img0} alt="n3" />
      </p>

      <H2 id="71-tngf">7.1 TNGF</H2>

      <p>
        TNGF（Trusted Non-3GPP Gateway Function）顧名思義，是針對「<strong>可信任的非 3GPP 網路</strong>
        」所設計的接入閘道。這類網路通常是由同一個營運商、或是與營運商有緊密合作關係的業者所建置與管理，例如：
      </p>

      <ul>
        <li>電信商自建的 Wi-Fi 熱點（Hotspot）</li>

        <li>企業與電信商共同規劃的專網 Wi-Fi</li>
      </ul>

      <p>
        在這種情境下，營運商可以信任 Wi-Fi 網路本身的部署與管理，因此在安全架構上可以相對簡化，將「非 3GPP AN
        + TNGF」這個組合視為類似 3GPP RAN 的一種延伸，透過 TNGF 把非 3GPP 接入整合進 5GC。
      </p>

      <p>從功能角度來看，TNGF 主要負責：</p>

      <ul>
        <li>在 UE 與 5GC 之間，建立並維護透過非 3GPP 網路的使用者面與控制面通道</li>

        <li>與 5GC（特別是 AMF/SMF）協調 UE 的註冊、PDU 會話建立與管理</li>

        <li>在需要時，負責與 Wi-Fi 端的 AAA / 認證系統配合，完成 UE 的接入驗證</li>
      </ul>

      <p>在「可信任」的前提下，TNGF 相關的安全設計通常有幾個重點：</p>

      <ul>
        <li>
          <strong>接入層保護</strong>：非 3GPP AN 端仍需採用企業級 Wi‑Fi 安全機制（如
          802.1X/Enterprise、WPA2/WPA3‑Enterprise），並與營運商的
          AAA/鑑權系統串接，避免任意終端直接進入接入網。
        </li>

        <li>
          <strong>網路邊界防護</strong>：TNGF 所在區域通常會與其他 IT 網路做明確網段與防火牆區隔，避免非 3GPP
          AN 被當成一般內網隨意連通。
        </li>

        <li>
          <strong>與 5GC 的信任關係</strong>：TNGF 與 5GC 之間的 SBI/N2/N3 連線，仍需依照一般 NF
          間的安全要求配置憑證與 TLS/IPsec，確保「被信任的」只是一個受控的接入網，而不是放棄核心網邊界的保護。
        </li>
      </ul>

      <Callout type="Tip">
        <p>簡單來說，當 Wi-Fi 網路可以被營運商視為「自己的延伸」時，就會走 TNGF 這條路。</p>
      </Callout>

      <H2 id="72-n3iwf">7.2 N3IWF</H2>

      <p>
        N3IWF（Non-3GPP InterWorking Function）則是為了支援「<strong>不可信任的非 3GPP 網路</strong>
        」而設計，最典型的例子就是 <strong>公共 Wi-Fi</strong>{' '}
        或各種使用者自行接入的網路（例如家用路由器、咖啡店熱點等）。在這種情況下，5GC 不能信任 Wi-Fi
        網路本身，因此必須：
      </p>

      <ul>
        <li>將 UE 視為從「不可信任的 IP 網路」接入</li>

        <li>
          透過 <strong>IPsec / IKEv2</strong> 為 UE 與 N3IWF 之間建立加密的隧道
        </li>

        <li>再透過這條安全隧道，把 NAS 與使用者面的流量導入 5GC</li>
      </ul>

      <p>整體流程可以簡單想像成：</p>

      <ol>
        <li>UE 先連上某個 Wi-Fi 或有線 IP 網路，取得 IP 位址（這一步與一般上網無異）。</li>

        <li>UE 啟動與 N3IWF 之間的 IKEv2 / IPsec 交握，建立加密通道。</li>

        <li>
          在這條 IPsec 隧道裡，UE 與 AMF 之間開始傳遞 NAS 訊息，等同於「透過非 3GPP 網路遠端連入 5GC」。
        </li>

        <li>後續的註冊、PDU 會話建立與使用者面封包，都會在這條隧道內被封裝與轉送。</li>
      </ol>

      <p>
        在 free5GC 專案中，N3IWF 有對應的模組與實作，常被用來示範「透過 Wi-Fi / Internet VPN 的方式，把 UE
        連到 5GC」的場景。從 5GC 的視角來看，可以把「非 3GPP AN + N3IWF」這個組合抽象成另一種
        RAN，只是它是建構在 IPsec/VPN 之上的「虛擬 RAN」。
      </p>

      <p>N3IWF 的安全關鍵在於「雙層防護」：</p>

      <ul>
        <li>
          <strong>外層 IPsec / IKEv2</strong>：透過憑證與金鑰建立 UE 與 N3IWF 之間的加密隧道，確保即使 Wi‑Fi
          或中間 IP 網路完全不可信，攻擊者也無法直接竊聽或篡改 5G 訊號與使用者面流量。
        </li>

        <li>
          <strong>內層 5G‑AKA / EAP‑AKA' 等機制</strong>：在 IPsec 隧道內，UE 仍需透過 5G 核心網的鑑權程序向
          AUSF/UDM 證明身分，這一層決定「你是誰、能不能用這張網」。
        </li>

        <li>
          在實作與實驗時，雖然可以用自簽憑證與簡化配置方便測試，但在接近實務的環境中，仍建議使用正式的
          PKI、嚴格管理 N3IWF 憑證與金鑰，避免 N3IWF 本身變成攻擊者的入口。
        </li>
      </ul>

      <Callout type="Tip">
        <p>
          若你熟悉傳統的 VPN 架構，可以把 N3IWF 想像成「專門為 5G UE 準備的 VPN
          Gateway」，只不過隧道裡跑的不是一般企業流量，而是 5G 的 NAS 與使用者面流量。
        </p>
      </Callout>

      <H2 id="73-atsss">7.3 ATSSS</H2>

      <p>
        <Img src={img1} alt="atsss" />
      </p>

      <p>
        ATSSS（Access Traffic Steering, Switching and Splitting）是 5G 為了支援「
        <strong>多接取路徑下的智慧流量控制</strong>」而提出的機制。簡單來說，就是讓同一支 UE 可以同時透過 3GPP
        接入（例如 5G NR）與非 3GPP 接入（例如 Wi-Fi/N3IWF），並由核心網與 UE 共同決定：
      </p>

      <ul>
        <li>某條流量應該走哪一條路徑（Steering）</li>

        <li>在某條路徑品質變差時是否要切換到另一條（Switching）</li>

        <li>或者同時使用多條路徑分流傳送（Splitting）</li>
      </ul>

      <p>從架構角度來看，ATSSS 涉及：</p>

      <ul>
        <li>在 UE 端的多通道支援與流量分類（通常需要特定的 UE 堆疊配合）</li>

        <li>
          在 5GC 中由 SMF/UPF、PCF 協同決定路徑與策略（例如根據應用類型、QoS、當前路況選擇 3GPP、非 3GPP
          或兩者同時）
        </li>
      </ul>

      <p>
        free5GC 在過去幾年的社群實驗中，也曾經展示過「<strong>N3IWF + 3GPP 的雙連線 ATSSS 範例</strong>」：
      </p>

      <p>
        UE 一方面透過 5G NR 連上 gNB，另一方面透過 Wi-Fi 與 N3IWF 建立 IPsec 隧道，兩條路徑最後都匯聚到同一個
        5GC/UPF，由核心網依據策略將部分流量導向 3GPP，部分流量導向非
        3GPP，或在兩者之間進行分流。這樣的組合提供了一個很好的實驗平台，讓你實際體驗「多接取、多路徑」在 5G
        核心網中的運作方式。
      </p>

      <H2 id="74-本章小結">7.4 本章小結</H2>

      <p>
        本章簡要介紹了 5G 核心網路支援的「非 3GPP 接入」與多接取流量控制機制：TNGF 與 N3IWF
        分別對應可信任與不可信任的 Wi-Fi / IP 網路接入，而 ATSSS 則進一步在 3GPP 與非 3GPP
        之間做流量的導向、切換與分流。理解這些機制，有助於你在設計或實驗 5G 網路時，思考「除了 3GPP RAN
        之外，還有哪些路徑可以把裝置安全且彈性地帶進 5GC」，以及如何善用多條路徑來提升體驗與可靠度。
      </p>
    </>
  )
}
