import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = '多個 UE'

export default function Page() {
  return (
    <>
      <h1 id="multiple-ues">多個 UE</h1>

      <Callout type="Note">
        <p>
          <strong>多個 UE</strong> 指的是可以用單一指令啟動多個 UE 實例。
        </p>

        <p>
          使用多個 UE 的指令之前，請先參考 <A href="/doc-user-guide/02-free-ran-ue/">free-ran-ue</A> 或{' '}
          <A href="/doc-user-guide/03-namespace-free-ran-ue/">free-ran-ue（Namespace）</A> 了解基本用法。
        </p>
      </Callout>

      <H2 id="insert-subscribers">新增用戶</H2>

      <p>啟動 UE 之前，需要先到 free5GC 的 Webconsole 建立用戶。</p>

      <p>
        free-ran-ue 也在 <code>script/10k-test-script</code> 目錄下提供新增腳本，可快速新增用戶：
      </p>

      <CodeBlock
        lang="bash"
        code={`./script/10k-test-script/insert-subscribors.sh 1000 # here we use 1000 UEs as an example## UE Command Usage`}
      />

      <H2 id="start-multiple-ues">啟動多個 UE</H2>

      <p>
        <code>ue</code> 指令提供了一次啟動多個 UE 的參數：
      </p>

      <CodeBlock
        lang="bash"
        code={`Usage:
  free-ran-ue ue [flags]

Examples:
  free-ran-ue ue

Flags:
  -p, --concurrent int   max concurrent UEs to start simultaneously (default 10)
  -c, --config string    config file path (default "config/ue.yaml")
  -h, --help             help for ue
  -n, --num int          number of UEs (default 1)`}
      />

      <ul>
        <li>
          <code>-p</code>、<code>--concurrent</code>：同時啟動的 UE 數量上限（預設為 10）
        </li>

        <li>
          <code>-n</code>、<code>--num</code>：要啟動的 UE 總數（預設為 1）
        </li>
      </ul>

      <p>若要啟動 1000 個 UE，且最多同時啟動 25 個：</p>

      <CodeBlock lang="bash" code={`./build/free-ran-ue ue -c config/ue.yaml -n 1000 -p 25`} />

      <Callout type="Tip">
        <p>
          請依照機器的效能調整 <code>-p</code> 參數，以達到更快且更穩定的啟動。
        </p>
      </Callout>
    </>
  )
}
