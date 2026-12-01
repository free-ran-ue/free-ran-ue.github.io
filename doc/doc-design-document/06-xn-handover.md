# Xn Handover

> [!Note]
> Xn handover moves a single connection UE from the source gNB to the target gNB over the Xn interface. The target gNB switches the downlink path in the core network with the **Path Switch Request**, so the UE keeps its PDU session.

## Trigger

Xn handover is triggered from the console with the source gNB's API (see [gNB API](02-gnb.md#api)):

```text
POST /api/gnb/ue/handover/target
{ "imsi": "imsi-208930000000001", "xnDialIp": "10.0.1.3", "xnDialPort": 31415 }
```

`xnDialIp` / `xnDialPort` is the Xn listen address of the target gNB. The console gets it from the target gNB's `GET /api/gnb/xn`, so any gNB with Xn enabled can be the target gNB, and no `xnDialIp` / `xnDialPort` is configured.

The UE must be in single connection: a UE in NR-DC, or a UE on a static NR-DC gNB, is rejected.

## Procedure

```text
 UE              source gNB                  target gNB                  AMF
  |                  |  HandoverRequest (Xn)     |                        |
  |                  |-------------------------->|  admit UE, allocate     |
  |                  |  HandoverRequestAck (Xn)  |  DL TEID                |
  |                  |<--------------------------|                        |
  |  handover command|                           |                        |
  |<-----------------|                           |                        |
  |  handover complete (control plane) + initial packet (data plane)       |
  |--------------------------------------------->|                        |
  |                  |                           |  PathSwitchRequest     |
  |                  |                           |----------------------->|
  |                  |                           |  PathSwitchRequestAck  |
  |                  |                           |<-----------------------|
  |                  |  UEContextReleaseCommand  |                        |
  |                  |<--------------------------|                        |
  |  release UE      |                           |                        |
```

### At source gNB

`processUeHandoverOut` in `gnb/handover.go`:

1. Move the UE to handover state `preparing`, so a second handover or an NR-DC modify of the UE is rejected.
2. Send the `HandoverRequest` to the target gNB with one Xn round trip. The `SourceToTargetTransparentContainer` carries:

    ```go
    type handoverContainer struct {
        MobileIdentity5GS string `json:"mobileIdentity5GS"`

        SourceXnIp   string `json:"sourceXnIp,omitempty"`
        SourceXnPort int    `json:"sourceXnPort,omitempty"`
    }
    ```

    `SourceXnIp` / `SourceXnPort` is the source gNB's `xnListenIp` / `xnListenPort`. The target gNB has no configured Xn peer, so it uses this address to reach the source gNB at the end of the handover.

3. Parse the `HandoverRequestAcknowledge`. Its container is the `HandoverCommand` with the target gNB's RAN control plane and data plane addresses.
4. Move the UE to state `handed out`, and send the handover command to the UE over N1:

    ```text
    handover command {"ranControlPlaneIp":"10.0.2.1","ranControlPlanePort":31413,"ranDataPlaneIp":"10.0.2.1","ranDataPlanePort":31414}
    ```

5. Wait for the `UEContextReleaseCommand` from the target gNB (up to `2 * HANDOVER_TIMEOUT`), then release the UE locally. Steps 4 and 5 are shared with [N2 handover](07-n2-handover.md) (`handOverUe`), which only differs in where the release comes from.

### At target gNB

1. `xnHandoverRequestProcessor`: admit the UE from the `HandoverRequest` (`newIncomingHandoverUe`, shared with N2 handover) (AMF UE NGAP ID, UL TEID, UE security capabilities, mobile identity), allocate a RAN UE NGAP ID and a DL TEID, and bind the source gNB's Xn address from the container to the `RanUe`. A request without `sourceXnPort` is rejected. An empty or unspecified (`0.0.0.0`) `sourceXnIp` falls back to the IP the Xn request came from.
2. Keep the UE as pending, and reply the `HandoverRequestAcknowledge` with the DL TEID and the `HandoverCommand`. A pending UE that does not arrive within `HANDOVER_TIMEOUT` is released.
3. `handleHandoverInConnection`: the UE connects to the RAN control plane with `handover complete <imsi>`, and the pending UE becomes a served UE.
4. `processPathSwitch`: send the `PathSwitchRequest` with the new DL TEID to the AMF, and wait for the `PathSwitchRequestAcknowledge` (up to `HANDOVER_TIMEOUT`).
5. Send the `UEContextReleaseCommand` to the source gNB at the bound Xn address, with the cause of success or failure, then clear the binding.

## At UE

`handleHandoverCommand` in `ue/ue.go`:

1. Ignore the command when NR-DC is enabled.
2. Dial the target gNB's RAN control plane and send `handover complete <imsi>`.
3. Dial the target gNB's RAN data plane and send the initial packet.
4. Switch to the new connections and close the ones to the source gNB. The TUN device and the PDU session are kept.
