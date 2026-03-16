class MooreMachine:
    def __init__(self, states, inputs, outputs, transition_fn, output_fn, initial_state, max_slots=5):
        self.states = states
        self.inputs = inputs
        self.outputs = outputs
        self.transition_fn = transition_fn
        self.output_fn = output_fn
        self.initial_state = initial_state
        self.current_state = initial_state
        self.max_slots = max_slots
        self.available_slots = max_slots
        self.history = [initial_state]

    def reset(self):
        self.current_state = self.initial_state
        self.available_slots = self.max_slots
        self.history = [self.initial_state]

    def process_input(self, input_val):
        if input_val not in self.inputs:
            raise ValueError(f"Invalid input: {input_val}")

        key = (self.current_state, input_val)
        
        # Check capacity limits before transition execution if applicable
        if input_val == 'car_arrives_entry' and self.available_slots == 0:
            # Overriding destination to PARKING_FULL if no space
            self.current_state = 'PARKING_FULL'
            self.history.append(self.current_state)
            return True
            
        if key in self.transition_fn:
            next_state = self.transition_fn[key]
            
            # Additional logic for parking counts during specific transitions
            if self.current_state == 'ALLOW_ENTRY' and next_state == 'IDLE' and input_val == 'car_enters_lot':
                self.available_slots = max(0, self.available_slots - 1)
            elif self.current_state == 'ALLOW_EXIT' and next_state == 'IDLE' and input_val == 'car_exits_lot':
                self.available_slots = min(self.max_slots, self.available_slots + 1)

            self.current_state = next_state
            self.history.append(self.current_state)
            return True
        return False
        
    def get_output(self):
        return self.output_fn.get(self.current_state, {})

    def get_state(self):
        return {
            "current_state": self.current_state,
            "output": self.get_output(),
            "available_slots": self.available_slots,
            "history": self.history
        }

Q = {'IDLE', 'CAR_AT_ENTRY', 'ALLOW_ENTRY', 'PARKING_FULL', 'CAR_AT_EXIT', 'ALLOW_EXIT'}
Sigma = {'car_arrives_entry', 'ticket_taken', 'car_enters_lot', 'car_arrives_exit', 'ticket_paid', 'car_exits_lot', 'car_leaves_entry'}
Delta = ['entry_gate', 'exit_gate', 'message']

transition_fn = {
    ('IDLE', 'car_arrives_entry'): 'CAR_AT_ENTRY',
    ('CAR_AT_ENTRY', 'ticket_taken'): 'ALLOW_ENTRY',
    ('CAR_AT_ENTRY', 'car_leaves_entry'): 'IDLE',
    ('ALLOW_ENTRY', 'car_enters_lot'): 'IDLE',
    ('PARKING_FULL', 'car_leaves_entry'): 'IDLE',
    ('IDLE', 'car_arrives_exit'): 'CAR_AT_EXIT',
    ('CAR_AT_EXIT', 'ticket_paid'): 'ALLOW_EXIT',
    ('ALLOW_EXIT', 'car_exits_lot'): 'IDLE'
}

output_fn = {
    'IDLE': {'entry_gate': 'closed', 'exit_gate': 'closed', 'message': 'Welcome'},
    'CAR_AT_ENTRY': {'entry_gate': 'closed', 'exit_gate': 'closed', 'message': 'Please take a ticket'},
    'ALLOW_ENTRY': {'entry_gate': 'open', 'exit_gate': 'closed', 'message': 'Proceed to parking'},
    'PARKING_FULL': {'entry_gate': 'closed', 'exit_gate': 'closed', 'message': 'Lot Full'},
    'CAR_AT_EXIT': {'entry_gate': 'closed', 'exit_gate': 'closed', 'message': 'Please pay ticket'},
    'ALLOW_EXIT': {'entry_gate': 'closed', 'exit_gate': 'open', 'message': 'Thank you'}
}

parking_machine = MooreMachine(
    states=Q,
    inputs=Sigma,
    outputs=Delta,
    transition_fn=transition_fn,
    output_fn=output_fn,
    initial_state='IDLE'
)
