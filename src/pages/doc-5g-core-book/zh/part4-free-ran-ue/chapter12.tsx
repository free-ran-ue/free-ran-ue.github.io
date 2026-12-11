import { A, Callout, H2 } from '@/components/doc'

export const title = '第 12 章：模擬器如何與 free5GC 整合'

export default function Page() {
  return (
    <>
      <h1 id="第-12-章模擬器如何與-free5gc-整合">第 12 章：模擬器如何與 free5GC 整合</h1>

      <Callout type="Note">
        <p>
          本章節預設讀者都了解如何啟動 free5GC 核心網路，對於核心網路部分不熟的讀者可以參考
          <A href="/doc-5g-core-book/zh/part3-deploy/chapter8/">第8章</A>。
        </p>
      </Callout>

      <H2 id="121-free5gc-中的-ue-資料">12.1 free5GC 中的 UE 資料</H2>

      <p>
        在啟動模擬器之前，我們需要先在 free5GC 的{' '}
        <A href="https://github.com/free5gc/webconsole">Web Console</A>{' '}
        中新增一筆訂閱者資料，相當於對核網宣告一個新的使用者設備（UE），具體如何新增可以參考：
        <A href="https://free5gc.org/guide/Webconsole/Create-Subscriber-via-webconsole/">
          Create Subscriber via Webconsole
        </A>
        .
      </p>

      <p>
        新增訂閱者資料的意義，可以想成一般情況前往電信業者辦理門號時，需要先把「這張
        SIM/這個用戶」登記到電信業者的系統裡：包含身分識別、鑑權用的密鑰、以及允許使用的服務方案。對 free5GC
        而言，這筆訂閱者資料就是核心網用來判斷「這個 UE 是否存在、能不能註冊、可以建立哪些 PDU
        Session」的依據；如果沒有先建立，UE 後續的註冊或鑑權流程通常就會失敗。
      </p>

      <p>
        實務上，你至少需要確保模擬器端（UE）使用的參數，能與 free5GC Web Console
        中建立的訂閱者資料一致，例如：
      </p>

      <ul>
        <li>
          <strong>IMSI / SUPI</strong>：用戶的唯一識別（UE 會帶著它進行註冊）
        </li>

        <li>
          <strong>鑑權資料（K、OP/OPc 等）</strong>：用於 AKA 鑑權流程
        </li>

        <li>
          <strong>切片與服務（S-NSSAI、DNN、允許的 PDU Session 設定）</strong>：決定 UE
          可以連到哪些網路/資料服務
        </li>
      </ul>

      <p>完成訂閱者建立後，我們才會進入下一節的整合流程，將 free-ran-ue 以正確的設定接入 free5GC。</p>

      <H2 id="122-整合流程">12.2 整合流程</H2>

      <p>下一節會再針對不同啟動方式做更細的操作說明；但在整合的「大方向」上，整體流程可以整理為：</p>

      <ol>
        <li>
          <p>
            <strong>啟動核心網路</strong>，並確認所有 NF 都正常運行
          </p>
        </li>

        <li>
          <p>
            <strong>透過 Web Console 新增訂閱者資料</strong>（UE subscription）
          </p>
        </li>

        <li>
          <p>
            <strong>啟動 gNB 模擬器</strong>，並確認其正常運作（包含）：
          </p>

          <ul>
            <li>正確連接 AMF（控制平面） / UPF（資料平面）</li>

            <li>開啟提供 UE 連接的控制平面端口與資料平面端口</li>
          </ul>
        </li>

        <li>
          <p>
            <strong>啟動 UE</strong> 連接 gNB，並完成 UE 註冊流程與 PDU Session 建立流程
          </p>
        </li>
      </ol>

      <H2 id="123-啟動方式">12.3 啟動方式</H2>

      <p>目前 free-ran-ue 提供的啟動方式為以下三種：</p>

      <ol>
        <li>
          <p>獨立機器啟動</p>

          <ul>
            <li>
              <p>
                <strong>優點</strong>
              </p>

              <ul>
                <li>
                  <strong>最直觀、最容易除錯</strong>：直接在主機上跑，網路命名、介面與路由相對透明。
                </li>

                <li>
                  <strong>效能最好</strong>：少一層虛擬化/隔離，通常更接近裸機表現。
                </li>

                <li>
                  <strong>適合快速驗證</strong>：單機 PoC、功能確認、抓 log 都方便。
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>缺點</strong>
              </p>

              <ul>
                <li>
                  <strong>隔離性較弱</strong>
                  ：不同測試情境/多組實驗容易互相影響（路由、介面、Port、殘留狀態）。
                </li>

                <li>
                  <strong>環境一致性較差</strong>：不同人/不同機器的系統依賴可能造成「你能跑、我不能跑」。
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>適合誰</strong>
              </p>

              <ul>
                <li>想先把流程跑通、要頻繁改碼/看 log 的開發者。</li>
              </ul>
            </li>
          </ul>

          <Callout type="Note">
            <p>
              獨立機器啟動操作流程請參考：
              <A href="https://free-ran-ue.github.io/doc-user-guide/02-free-ran-ue/">官方教學</A>
            </p>
          </Callout>
        </li>

        <li>
          <p>命名空間啟動</p>

          <ul>
            <li>
              <p>
                <strong>優點</strong>
              </p>

              <ul>
                <li>
                  <strong>隔離性佳但仍貼近主機網路</strong>：可把不同 UE/gNB/情境放到不同
                  namespace，減少互相干擾。
                </li>

                <li>
                  <strong>方便做多情境/多 UE 測試</strong>：同一台機器上做較複雜的拓撲與網路隔離更自然。
                </li>

                <li>
                  <strong>除錯仍相對友善</strong>：比容器少一些封裝層，網路問題通常比較好追。
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>缺點</strong>
              </p>

              <ul>
                <li>
                  <strong>操作門檻較高</strong>：需要對 Linux namespace、veth、路由與權限有基本概念。
                </li>

                <li>
                  <strong>清理成本</strong>：測試中斷時需要確實清理 namespace/介面，避免殘留影響下次實驗。
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>適合誰</strong>
              </p>

              <ul>
                <li>想在單機上做更接近真實網路隔離的整合測試、或需要同時跑多組實驗的使用者。</li>
              </ul>
            </li>
          </ul>

          <Callout type="Note">
            <p>
              命名空間啟動操作流程請參考：
              <A href="https://free-ran-ue.github.io/doc-user-guide/03-quickstart-free-ran-ue/">官方教學</A>
            </p>
          </Callout>
        </li>

        <li>
          <p>Docker 容器虛擬化啟動</p>

          <ul>
            <li>
              <p>
                <strong>優點</strong>
              </p>

              <ul>
                <li>
                  <strong>環境可重現性最佳</strong>：依賴與版本被容器鎖住，最利於團隊協作與 CI 自動化。
                </li>

                <li>
                  <strong>部署/搬移方便</strong>：同一套容器配置可在不同機器快速啟動。
                </li>

                <li>
                  <strong>容易與整套測試平台整合</strong>：例如與 free5GC、資料面工具、監控元件一起 compose
                  起來。
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>缺點</strong>
              </p>

              <ul>
                <li>
                  <strong>網路除錯相對麻煩</strong>：NAT、bridge、port mapping 會增加定位成本。
                </li>

                <li>
                  <strong>效能與特權需求</strong>：某些網路/介面操作可能需要 <code>--privileged</code> 或額外
                  capability，使用上要更小心，以 free5GC 來說，UPF 就會依賴核心的 gtp5g 模組來做封包的轉送。
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>適合誰</strong>
              </p>

              <ul>
                <li>想做可重複的整合測試、要上 CI、或要在多台環境快速部署的使用者。</li>
              </ul>
            </li>
          </ul>

          <Callout type="Note">
            <p>
              Docker 容器虛擬化啟動操作流程請參考：
              <A href="https://free-ran-ue.github.io/doc-user-guide/10-docker/">官方教學</A>
            </p>
          </Callout>
        </li>
      </ol>

      <Callout type="Tip">
        <p>快速選擇建議（懶人決策）</p>

        <ul>
          <li>
            <strong>我在開發/除錯、想最快看到 log</strong>：選 <strong>獨立機器</strong>
          </li>

          <li>
            <strong>我要在同一台機器上跑多情境、希望網路隔離更清楚</strong>：選 <strong>命名空間</strong>
          </li>

          <li>
            <strong>我要可重現、要團隊共用、要跑 CI/自動化</strong>：選 <strong>Docker</strong>
          </li>
        </ul>
      </Callout>

      <H2 id="124-設定檔配置">12.4 設定檔配置</H2>

      <p>
        啟動的核心概念與設定檔配置很簡單：
        <strong>
          讓 free5GC（核心網）與 gNB/UE（模擬器）在同一個可互通的網路上，且 IP/Port 設定彼此一致
        </strong>
        。
      </p>

      <p>
        在第 8 章部署 free5GC 時，你會在 AMF/SMF/UPF 的設定檔中配置對外服務的位址；同樣地，free-ran-ue 的 gNB
        設定檔也必須填入對應的 AMF/UPF 位址，才能成功建立控制面與資料面的連線。
      </p>

      <ol>
        <li>
          <p>網路與位址規劃（建議做法）</p>

          <p>
            以下以 free-ran-ue 提供的{' '}
            <A href="https://github.com/free-ran-ue/free-ran-ue/blob/main/config/gnb.yaml">gNB 設定</A> 與{' '}
            <A href="https://github.com/free-ran-ue/free-ran-ue/blob/main/config/ue.yaml">UE 設定</A>{' '}
            為例，將整體拓撲拆成兩段理解：
          </p>

          <ul>
            <li>
              <p>
                <strong>核心網 ↔ gNB（N2/N3）</strong>：使用 <code>10.0.1.0/24</code>
              </p>

              <ul>
                <li>
                  核心網（AMF/UPF）：<code>10.0.1.1</code>
                </li>

                <li>
                  gNB（RAN）：<code>10.0.1.2</code>
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>UE ↔ gNB（本地接入網段）</strong>：使用 <code>10.0.2.0/24</code>
              </p>

              <ul>
                <li>
                  gNB 對 UE 開放的接入位址：<code>10.0.2.1</code>
                </li>

                <li>UE 會透過此位址與 gNB 建立控制面/資料面連線</li>
              </ul>
            </li>
          </ul>

          <Callout type="Note">
            <p>
              重點：獨立機器模式通常不會幫你「自動做網路隔離」。因此你要先確保上述兩個網段在你的主機上可被正確路由/綁定（例如有對應的介面或路由規則），否則即使設定檔寫對，連線也會因為網路不可達而失敗。
            </p>
          </Callout>
        </li>

        <li>
          <p>gNB 設定檔重點</p>

          <p>
            下面列出最常需要對齊的欄位（其餘如 <code>plmnId</code>/<code>tai</code>/<code>snssai</code> 需與
            UE/訂閱者資料一致）：
          </p>

          <ul>
            <li>
              <p>
                <strong>核心網對接（N2/N3）</strong>
              </p>

              <ul>
                <li>
                  <code>amfN2Ip</code>：AMF 的 N2 IP（例：<code>10.0.1.1</code>）
                </li>

                <li>
                  <code>ranN2Ip</code>：gNB 用來連 AMF 的 N2 IP（例：<code>10.0.1.2</code>）
                </li>

                <li>
                  <code>upfN3Ip</code>：UPF 的 N3 IP（例：<code>10.0.1.1</code>）
                </li>

                <li>
                  <code>ranN3Ip</code>：gNB 用來連 UPF 的 N3 IP（例：<code>10.0.1.2</code>）
                </li>

                <li>
                  <code>amfN2Port</code>：AMF N2 port（常見 <code>38412</code>）
                </li>

                <li>
                  <code>upfN3Port</code>：UPF N3 GTP-U port（常見 <code>2152</code>）
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>提供 UE 接入（RAN 對 UE 開放）</strong>
              </p>

              <ul>
                <li>
                  <code>ranControlPlaneIp</code> / <code>ranControlPlanePort</code>：UE
                  連線用的控制面位址/埠（例：<code>10.0.2.1:31413</code>）
                </li>

                <li>
                  <code>ranDataPlaneIp</code> / <code>ranDataPlanePort</code>：UE 連線用的資料面位址/埠（例：
                  <code>10.0.2.1:31414</code>）
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>Console API（選用）</strong>
              </p>

              <ul>
                <li>
                  <code>api.ip</code> / <code>api.port</code>：提供 Web Console 拉取狀態用的 API 位址/埠（例：
                  <code>10.0.1.2:40104</code>）
                </li>
              </ul>
            </li>
          </ul>
        </li>

        <li>
          <p>
            UE 設定檔重點（<code>ue</code> 區段）
          </p>

          <p>UE 設定檔的重點是「連到哪個 gNB」以及「UE 自己是誰」：</p>

          <ul>
            <li>
              <p>
                <strong>連到 gNB 的接入位址</strong>
              </p>

              <ul>
                <li>
                  <code>ranControlPlaneIp</code> / <code>ranControlPlanePort</code>：必須與 gNB 的{' '}
                  <code>ranControlPlaneIp/Port</code> 相同（例：<code>10.0.2.1:31413</code>）
                </li>

                <li>
                  <code>ranDataPlaneIp</code> / <code>ranDataPlanePort</code>：必須與 gNB 的{' '}
                  <code>ranDataPlaneIp/Port</code> 相同（例：<code>10.0.2.1:31414</code>）
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>身分與鑑權（需與 free5GC 訂閱者一致）</strong>
              </p>

              <ul>
                <li>
                  <code>plmnId (mcc/mnc)</code> + <code>msin</code>：共同組成 UE 的識別（IMSI/SUPI
                  的組成來源之一）
                </li>

                <li>
                  <code>authenticationSubscription</code>：鑑權所需資料（例如 <code>encPermanentKey</code>、
                  <code>encOpcKey</code>、<code>sequenceNumber</code>）
                </li>
              </ul>
            </li>

            <li>
              <p>
                <strong>資料面服務</strong>
              </p>

              <ul>
                <li>
                  <code>pduSession.dnn</code>：要連的 DNN（例：<code>internet</code>）
                </li>

                <li>
                  <code>pduSession.snssai</code>：要用的 slice（需與訂閱者設定一致）
                </li>

                <li>
                  <code>ueTunnelDevice</code>：UE 建立本地 TUN 介面的名稱前綴（例：<code>ueTun</code>
                  ，常見會生成 <code>ueTun0</code>）
                </li>
              </ul>
            </li>
          </ul>
        </li>

        <li>
          <p>啟動順序與驗證方式</p>

          <p>建議按以下順序啟動並逐步驗證（每一步通過再往下）：</p>

          <ol>
            <li>
              <p>
                <strong>啟動 free5GC</strong>，確認 AMF/UPF 等 NF 都正常，且 AMF（N2）與 UPF（N3）位址可被 gNB
                連到
              </p>
            </li>

            <li>
              <p>
                <strong>在 Web Console 建立訂閱者</strong>，確保 IMSI/鑑權資料/S-NSSAI/DNN 與 UE 設定一致
              </p>
            </li>

            <li>
              <p>
                <strong>啟動 gNB</strong>
              </p>

              <ul>
                <li>你應該能在 log 看到與 AMF 的 NGAP 建立成功</li>

                <li>若有用戶面，應能看到與 UPF 的資料面對接/隧道相關訊息</li>
              </ul>
            </li>

            <li>
              <p>
                <strong>啟動 UE</strong>
              </p>

              <ul>
                <li>你應該能看到 UE 註冊成功、PDU Session 建立成功</li>

                <li>
                  在主機上可觀察到 UE 的 TUN 介面（例如 <code>ueTun0</code>）出現
                </li>
              </ul>
            </li>
          </ol>

          <Callout type="Caution">
            <p>
              若卡住：第一優先檢查「IP 是否可達」與「設定檔的 IP/Port 是否對齊」，其次才看鑑權資料與 slice/DNN
              是否一致。
            </p>
          </Callout>
        </li>
      </ol>

      <H2 id="125-本章小結">12.5 本章小結</H2>

      <p>
        本章說明 free-ran-ue 與 free5GC
        整合時，最關鍵的不是「指令怎麼打」，而是先把整體依賴關係理清楚：核心網要先有對應的訂閱者資料，gNB
        才能完成控制面對接並為 UE 的資料面鋪路，UE 才能順利完成註冊與 PDU Session 建立，最終在本機建立如{' '}
        <code>ueTun0</code> 的資料通道。
      </p>

      <p>在實作上，你可以用兩個原則快速排查大多數問題：</p>

      <ul>
        <li>
          <strong>先連通、再鑑權、最後資料面</strong>：先確認 IP/Port 可達與對接成功，再檢查 IMSI/鑑權資料與
          slice/DNN 是否一致，最後才看 PDU Session 與用戶面封包是否能跑通。
        </li>

        <li>
          <strong>設定要一致</strong>：gNB/UE 設定檔中的 PLMN、S-NSSAI、DNN 與 free5GC Web Console
          的訂閱者設定，必須保持一致，否則流程會在註冊或 session 建立階段卡住。
        </li>
      </ul>

      <p>
        此外，本章也比較了三種啟動方式（獨立機器、命名空間、Docker）。你可以依照「除錯便利性、隔離需求、可重現性與是否要上
        CI」來選擇合適的部署方式，並將整合流程逐步工程化成可重複使用的測試環境。
      </p>
    </>
  )
}
