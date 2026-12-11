import { A, CodeBlock, H2 } from '@/components/doc'

export const title = 'Log 等級'

export default function Page() {
  return (
    <>
      <h1 id="logger-level">Log 等級</h1>

      <p>gNB、UE 與 console 的設定檔中都有一個 log 等級欄位：</p>

      <CodeBlock
        lang="yaml"
        code={`logger:
  level: "info" # error, warn, info, debug, trace, test`}
      />

      <H2 id="log-description">Log 說明</H2>

      <p>gNB、UE 與 console 共有六種 log 等級：</p>

      <ul>
        <li>error：導致應用程式停止運作的嚴重錯誤。</li>

        <li>warn：不影響應用程式功能的異常事件。</li>

        <li>info：使用者應該知道的一般資訊。</li>

        <li>debug：開發者除錯時有用的資訊。</li>

        <li>trace：逐步記錄的詳細資訊，用於深入分析。</li>

        <li>test：開發者在任何地方檢查用的 log。</li>
      </ul>

      <p>
        可以在<A href="https://github.com/free-ran-ue/free-ran-ue/tree/main/config">設定檔</A>中自訂。
      </p>
    </>
  )
}
