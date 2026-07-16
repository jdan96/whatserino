const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

const PROFILE_ROOT = path.join(__dirname, "profiles");

if (!fs.existsSync(PROFILE_ROOT)) {
    fs.mkdirSync(PROFILE_ROOT);
}

const runningAccounts = new Map();

function findChrome() {

    const possible = [

        "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
        "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
        path.join(
            process.env.LOCALAPPDATA || "",
            "Google\\Chrome\\Application\\chrome.exe"
        )

    ];

    for (const p of possible) {

        if (fs.existsSync(p))
            return p;

    }

    throw new Error("Google Chrome not found.");

}

const CHROME = findChrome();

function getProfile(name){

    const profile = path.join(PROFILE_ROOT,name);

    if(!fs.existsSync(profile))
        fs.mkdirSync(profile,{recursive:true});

    return profile;

}

function getPort(name){

    let hash = 0;

    for(const c of name){

        hash += c.charCodeAt(0);

    }

    return 9222 + (hash % 500);

}

function launchAccount(name){

    if(runningAccounts.has(name)){

        const proc = runningAccounts.get(name);

        try{

            process.kill(proc.pid,0);

            console.log(name+" already running");

            return;

        }
        catch{

            runningAccounts.delete(name);

        }

    }

    const profile = getProfile(name);

    const port = getPort(name);

    const chrome = spawn(

        CHROME,

        [

            `--user-data-dir=${profile}`,

            "--new-window",

            "--app=https://web.whatsapp.com",

            "--disable-session-crashed-bubble",

            "--no-first-run",

            "--no-default-browser-check",

            `--remote-debugging-port=${port}`

        ],

        {

            detached:true,
            stdio:"ignore"

        }

    );

    chrome.unref();

    runningAccounts.set(name,chrome);

    console.log(name+" launched on port "+port);

}

module.exports={

    launchAccount,
    getPort

};