const timeToDateTime = (timeString) => {
    const [ hours, minutes ] = timeString.split(":").map(Number);
    const now = new Date();

    now.setHours(hours);
    now.setMinutes(minutes);
    now.setSeconds(0);

    return new Date(now);
}

module.exports = timeToDateTime;