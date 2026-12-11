import { A, Callout, CodeBlock, H2 } from '@/components/doc'

export const title = 'Multiple UEs'

export default function Page() {
  return (
    <>
      <h1 id="multiple-ues">Multiple UEs</h1>

      <Callout type="Note">
        <p>
          <strong>Multiple UEs</strong> means you can launch more than one UE instance with a single command.
        </p>

        <p>
          Before using the multiple UEs command, please refer to{' '}
          <A href="/doc-user-guide/02-free-ran-ue/">free-ran-ue</A> or{' '}
          <A href="/doc-user-guide/03-namespace-free-ran-ue/">free-ran-ue with Namespace</A> for basic usage.
        </p>
      </Callout>

      <H2 id="insert-subscribers">Insert Subscribers</H2>

      <p>Before starting UEs, you need to go to free5GC's Webconsole and create subscribers.</p>

      <p>
        free-ran-ue also provides insertion scripts under the <code>script/10k-test-script</code> directory
        for quickly inserting subscribers:
      </p>

      <CodeBlock
        lang="bash"
        code={`./script/10k-test-script/insert-subscribors.sh 1000 # here we use 1000 UEs as an example## UE Command Usage`}
      />

      <H2 id="start-multiple-ues">Start Multiple UEs</H2>

      <p>
        The <code>ue</code> command provides parameters for launching multiple UEs at once:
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
          <code>-p</code>, <code>--concurrent</code>: maximum number of UEs to start concurrently (default 10)
        </li>

        <li>
          <code>-n</code>, <code>--num</code>: total number of UEs to start (default 1)
        </li>
      </ul>

      <p>If you want to launch 1000 UEs with up to 25 UEs starting concurrently:</p>

      <CodeBlock lang="bash" code={`./build/free-ran-ue ue -c config/ue.yaml -n 1000 -p 25`} />

      <Callout type="Tip">
        <p>
          The <code>-p</code> parameter should be tuned according to your machine's capacity to achieve faster
          and more stable launches.
        </p>
      </Callout>
    </>
  )
}
