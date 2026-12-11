import { A, CodeBlock, H2 } from '@/components/doc'

export const title = 'Logger Level'

export default function Page() {
  return (
    <>
      <h1 id="logger-level">Logger Level</h1>

      <p>For gNB, UE and console, there is a log level field in the configuration file:</p>

      <CodeBlock
        lang="yaml"
        code={`logger:
  level: "info" # error, warn, info, debug, trace, test`}
      />

      <H2 id="log-description">Log Description</H2>

      <p>There are six log levels available for gNB, UE and console:</p>

      <ul>
        <li>error: Critical errors that cause the application to stop.</li>

        <li>warn: Unusual events that do not affect application functionality.</li>

        <li>info: General information that users should be aware of.</li>

        <li>debug: Information useful for developers during debugging.</li>

        <li>trace: Detailed step-by-step information for in-depth analysis.</li>

        <li>test: Logs for developer checking anywhere.</li>
      </ul>

      <p>
        This can be customized in the{' '}
        <A href="https://github.com/free-ran-ue/free-ran-ue/tree/main/config">configuration files</A>.
      </p>
    </>
  )
}
