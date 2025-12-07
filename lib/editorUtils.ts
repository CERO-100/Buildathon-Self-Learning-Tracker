
interface Block {
    id: string;
    type: string;
    content: string;
    completed?: boolean;
}

export function convertBlocksToHtml(blocks: Block[]): string {
    if (!Array.isArray(blocks) || blocks.length === 0) return "";

    let html = "";

    // Helper to close a list if we were in one
    let inTaskList = false;

    blocks.forEach((block, index) => {
        // If we were in a task list and this block is NOT a todo, close the list
        if (inTaskList && block.type !== "todo") {
            html += "</ul>";
            inTaskList = false;
        }

        switch (block.type) {
            case "heading1":
                html += `<h1>${block.content}</h1>`;
                break;
            case "heading2":
                html += `<h2>${block.content}</h2>`;
                break;
            case "heading3":
                html += `<h3>${block.content}</h3>`;
                break;
            case "paragraph":
                // simple paragraphs
                html += `<p>${block.content}</p>`;
                break;
            case "quote":
                html += `<blockquote>${block.content}</blockquote>`;
                break;
            case "code":
                html += `<pre><code>${block.content}</code></pre>`;
                break;
            case "divider":
                html += `<hr />`;
                break;
            case "todo":
                if (!inTaskList) {
                    html += '<ul data-type="taskList">';
                    inTaskList = true;
                }
                const checked = block.completed ? 'true' : 'false';
                html += `<li data-type="taskItem" data-checked="${checked}"><label><input type="checkbox" ${block.completed ? "checked" : ""}><span></span></label><div><p>${block.content}</p></div></li>`;
                break;
            default:
                // Fallback to paragraph
                html += `<p>${block.content}</p>`;
                break;
        }
    });

    // Close list if it ended with a todo
    if (inTaskList) {
        html += "</ul>";
    }

    return html;
}
