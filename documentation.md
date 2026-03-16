# Autonomous Intelligent Parking System Simulator
## Moore Machine Theoretical Model

This system uses a **Moore Machine** to deterministically control the state and behavior of a smart parking lot.

A Moore Machine is defined as a 6-tuple $M = (Q, \Sigma, \Delta, \delta, \lambda, q_0)$:

### 1. States ($Q$)
The set of possible states the system can reside in.
$Q = \{\text{IDLE, CAR\_AT\_ENTRY, ALLOW\_ENTRY, PARKING\_FULL, CAR\_AT\_EXIT, ALLOW\_EXIT}\}$

### 2. Input Alphabet ($\Sigma$)
The set of discrete events that trigger state transitions.
$\Sigma = \{\text{car\_arrives\_entry, ticket\_taken, car\_enters\_lot, car\_arrives\_exit, ticket\_paid, car\_exits\_lot, car\_leaves\_entry}\}$

### 3. Output Alphabet ($\Delta$)
The set of output signals. In a Moore Machine, the output is determined *solely* by the current state.
$\Delta = \{\text{entry\_gate, exit\_gate, message}\}$

### 4. Transition Function ($\delta: Q \times \Sigma \to Q$)
Determines the next state based on current state and input.

| Current State ($Q$) | Input ($\Sigma$) | Next State ($\delta$) |
|:---|:---|:---|
| IDLE | car_arrives_entry | CAR_AT_ENTRY |
| IDLE | car_arrives_exit | CAR_AT_EXIT |
| CAR_AT_ENTRY | ticket_taken | ALLOW_ENTRY |
| CAR_AT_ENTRY | car_leaves_entry | IDLE |
| ALLOW_ENTRY | car_enters_lot | IDLE |
| CAR_AT_EXIT | ticket_paid | ALLOW_EXIT |
| ALLOW_EXIT | car_exits_lot | IDLE |
| PARKING_FULL | car_leaves_entry | IDLE |

*Note: If `car_arrives_entry` occurs while available slots = 0, the environment overrides the transition directly to PARKING_FULL.*

### 5. Output Function ($\lambda: Q \to \Delta$)
Maps every state to an output configuration.

| State ($Q$) | Output ($\lambda$) |
|:---|:---|
| IDLE | Entry: Closed, Exit: Closed, Msg: "Welcome" |
| CAR_AT_ENTRY | Entry: Closed, Exit: Closed, Msg: "Please take a ticket" |
| ALLOW_ENTRY | Entry: Open, Exit: Closed, Msg: "Proceed to parking" |
| PARKING_FULL | Entry: Closed, Exit: Closed, Msg: "Lot Full" |
| CAR_AT_EXIT | Entry: Closed, Exit: Closed, Msg: "Please pay ticket" |
| ALLOW_EXIT | Entry: Closed, Exit: Open, Msg: "Thank you" |

### 6. Initial State ($q_0$)
The starting condition of the machine.
$q_0 = \text{IDLE}$

---

## Architecture Requirements
- **Backend (Python/FastAPI)**: Maintains the singleton state of the Moore Machine, evaluating transitions and returning outputs. Also handles dynamic endpoints.
- **Frontend (React)**:
  - Consumes `/state` polling to update the UI.
  - Generates a dynamic 3D simulation reflecting outputs (gates opening) and state.
  - Displays a live D3 node-link graph of the automata highlighting the active state.
