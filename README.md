# Academic website and CV of Andras Niedermayer

A [Hugo](https://gohugo.io) site and a CV in [Typst](https://typst.app) that share the same data files.

| Branch | Published at |
| --- | --- |
| `main` | https://afniedermayer.github.io/ |
| `staging` | https://afniedermayer.github.io/staging/ |

To try a change, edit a file on the `staging` branch and look at the staging address about a minute later.
To publish it, merge `staging` into `main`. Progress and errors are on the
[Actions page](https://github.com/afniedermayer/afniedermayer.github.io/actions).

## Live preview while editing

- **On your computer:** run `./preview` in this folder. It opens the website at http://localhost:1313 and updates it, and the CV on its CV page, each time you save a file. It needs Hugo and Typst.
- **In the browser:** [open the staging branch in GitHub Codespaces](https://codespaces.new/afniedermayer/afniedermayer.github.io/tree/staging). The same preview starts by itself.

To see the CV beside the code while typing, open `cv/cv.typ` in VS Code or Codespaces and use the preview button of the Tinymist extension.

[AGENTS.md](AGENTS.md) explains the files, the local build, and how to add a paper or a talk.
