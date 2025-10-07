A creative coding project that simulates wind chimes using the Matter.js physics engine and generates sound in real-time with the Web Audio API. Either interact with the chimes by dragging them around or enable the wind, set it up to your preference and let them do their thing.

## Local Setup

Because this project uses `fetch()` to load the audio impulse response file, you **cannot** run it by simply opening the `index.html` file in your browser. This will cause a CORS (Cross-Origin Resource Sharing) error due to browser security policies.

You must serve the files from a local web server. Here are two simple ways to do that:

### 1. Using VS Code Live Server

1.  Install the **Live Server** extension by Ritwick Dey in Visual Studio Code.
2.  Right-click on the `index.html` file in your project.
3.  Select "Open with Live Server".

### 2. Using Python

1.  Open a terminal or command prompt in the project's root directory.
2.  Run the following command (for Python 3):
    ```bash
    python -m http.server
    ```
3.  Open your browser and navigate to `http://localhost:8000`.

## Technology Stack

*   **Physics Engine**: [Matter.js](https://brm.io/matter-js/)
*   **Audio**: [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
*   **Rendering**: HTML5 Canvas

## Acknowledgements & Attribution

The reverb effect in this project is made possible by a real-world impulse response provided by the OpenAIR project at the University of York.

*   **Source**: [Wheldrake Wood - S1R1 M30](https://www.openair.hosted.york.ac.uk/?page_id=1293)
*   **Description**: Impulse responses recorded in an Abies Grandis forest in Wheldrake Wood, York. The environment is dominated by tall, straight tree trunks, creating a unique acoustic space.
*   **Measurement Team**: Sinuo Feng, Frank Stevens, Andrew Chadwick, Richie Cully
*   **Capture Date**: Thu, 22/06/2023
*   **License**: This work is licensed under a [Creative Commons Attribution 4.0 International License](https://creativecommons.org/licenses/by/4.0/).