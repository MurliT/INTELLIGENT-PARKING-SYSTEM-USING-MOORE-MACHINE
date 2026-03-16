import networkx as nx
import matplotlib.pyplot as plt
import matplotlib
matplotlib.use('Agg') # Safe for non-interactive backend
from moore_machine import Q, Sigma, Delta, transition_fn, output_fn

def generate_moore_graph(filename="moore_machine", format="png"):
    G = nx.DiGraph()
    
    # Add nodes with outputs
    for state in Q:
        out = output_fn.get(state, {})
        label = f"{state}\nEn: {out.get('entry_gate', 'C')}\nEx: {out.get('exit_gate', 'C')}"
        G.add_node(state, label=label)
            
    # Add edges
    edge_labels = {}
    for (src, inp), dst in transition_fn.items():
        if G.has_edge(src, dst):
            edge_labels[(src, dst)] += f",\n{inp}"
        else:
            G.add_edge(src, dst)
            edge_labels[(src, dst)] = inp
            
    plt.figure(figsize=(10, 8))
    # fixed position for better readability
    pos = nx.spring_layout(G, k=2, seed=42)
    
    # Draw nodes
    node_labels = nx.get_node_attributes(G, 'label')
    nx.draw_networkx_nodes(G, pos, node_size=4000, node_color='lightblue', edgecolors='black')
    nx.draw_networkx_labels(G, pos, labels=node_labels, font_size=8, font_family='sans-serif')
    
    # Draw edges
    nx.draw_networkx_edges(G, pos, edge_color='gray', arrows=True, arrowsize=20, connectionstyle='arc3,rad=0.1')
    nx.draw_networkx_edge_labels(G, pos, edge_labels=edge_labels, font_size=7, label_pos=0.3)
    
    plt.axis('off')
    filepath = f"{filename}.{format}"
    plt.savefig(filepath, format=format, bbox_inches='tight')
    plt.close()
    
    return filepath


if __name__ == "__main__":
    # When run as a script, generate the graph and print where it was saved.
    out_path = generate_moore_graph()
    print(f"Saved graph to {out_path}")
