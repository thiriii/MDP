import React from "react";
import { useState, useEffect } from "react";
import QueryAPI from "./QueryAPI";

const Direction = {
  NORTH: 0,
  EAST: 2,
  SOUTH: 4,
  WEST: 6,
  SKIP: 8,
};

const ObDirection = {
  NORTH: 0,
  EAST: 2,
  SOUTH: 4,
  WEST: 6,
  SKIP: 8,
};

const DirectionToString = {
  0: "Up",
  2: "Right",
  4: "Down",
  6: "Left",
  8: "None",
};

const transformCoord = (x, y) => {
  return { x: 19 - y, y: x };
};

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function Simulator() {
  const [robotState, setRobotState] = useState({
    x: 1,
    y: 1,
    d: Direction.NORTH,
    s: -1,
  });
  const [robotX, setRobotX] = useState(1);
  const [robotY, setRobotY] = useState(1);
  const [robotDir, setRobotDir] = useState(0);
  const [obstacles, setObstacles] = useState([]);
  const [obXInput, setObXInput] = useState(0);
  const [obYInput, setObYInput] = useState(0);
  const [directionInput, setDirectionInput] = useState(ObDirection.NORTH);
  const [isComputing, setIsComputing] = useState(false);
  const [path, setPath] = useState([]);
  const [commands, setCommands] = useState([]);
  const [page, setPage] = useState(0);

  const generateNewID = () => {
    while (true) {
      let new_id = Math.floor(Math.random() * 10) + 1;
      let ok = true;
      for (const ob of obstacles) {
        if (ob.id === new_id) {
          ok = false;
          break;
        }
      }
      if (ok) return new_id;
    }
  };

  const generateRobotCells = () => {
    const robotCells = [];
    let markerX = 0;
    let markerY = 0;

    if (Number(robotState.d) === Direction.NORTH) markerY++;
    else if (Number(robotState.d) === Direction.EAST) markerX++;
    else if (Number(robotState.d) === Direction.SOUTH) markerY--;
    else if (Number(robotState.d) === Direction.WEST) markerX--;

    for (let i = -1; i < 2; i++) {
      for (let j = -1; j < 2; j++) {
        const coord = transformCoord(robotState.x + i, robotState.y + j);
        if (markerX === i && markerY === j) {
          robotCells.push({
            x: coord.x,
            y: coord.y,
            d: robotState.d,
            s: robotState.s,
          });
        } else {
          robotCells.push({ x: coord.x, y: coord.y, d: null, s: -1 });
        }
      }
    }
    return robotCells;
  };

  const onChangeX = (event) => {
    if (Number.isInteger(Number(event.target.value))) {
      const nb = Number(event.target.value);
      if (0 <= nb && nb < 20) {
        setObXInput(nb);
        return;
      }
    }
    setObXInput(0);
  };

  const onChangeY = (event) => {
    if (Number.isInteger(Number(event.target.value))) {
      const nb = Number(event.target.value);
      if (0 <= nb && nb <= 19) {
        setObYInput(nb);
        return;
      }
    }
    setObYInput(0);
  };

  const onChangeRobotX = (event) => {
    if (Number.isInteger(Number(event.target.value))) {
      const nb = Number(event.target.value);
      if (1 <= nb && nb < 19) {
        setRobotX(nb);
        return;
      }
    }
    setRobotX(1);
  };

  const onChangeRobotY = (event) => {
    if (Number.isInteger(Number(event.target.value))) {
      const nb = Number(event.target.value);
      if (1 <= nb && nb < 19) {
        setRobotY(nb);
        return;
      }
    }
    setRobotY(1);
  };

  const onClickObstacle = () => {
    if (!obXInput && !obYInput) return;
    const newObstacles = [...obstacles];
    newObstacles.push({
      x: obXInput,
      y: obYInput,
      d: directionInput,
      id: generateNewID(),
    });
    setObstacles(newObstacles);
  };

  const onClickRobot = () => {
    setRobotState({ x: robotX, y: robotY, d: robotDir, s: -1 });
  };

  const onDirectionInputChange = (event) => {
    setDirectionInput(Number(event.target.value));
  };

  const onRobotDirectionInputChange = (event) => {
    setRobotDir(event.target.value);
  };

  const onRemoveObstacle = (ob) => {
    if (path.length > 0 || isComputing) return;
    const newObstacles = obstacles.filter(
      (o) => !(o.x === ob.x && o.y === ob.y)
    );
    setObstacles(newObstacles);
  };

  const compute = () => {
    setIsComputing(true);
    QueryAPI.query(obstacles, robotX, robotY, robotDir, (data, err) => {
      if (data) {
        setPath(data.data.path);
        const commands = [];
        for (let x of data.data.commands) {
          if (!x.startsWith("SNAP")) commands.push(x);
        }
        setCommands(commands);
      }
      setIsComputing(false);
    });
  };

  const onResetAll = () => {
    setRobotX(1);
    setRobotDir(0);
    setRobotY(1);
    setRobotState({ x: 1, y: 1, d: Direction.NORTH, s: -1 });
    setPath([]);
    setCommands([]);
    setPage(0);
    setObstacles([]);
  };

  const onReset = () => {
    setRobotX(1);
    setRobotDir(0);
    setRobotY(1);
    setRobotState({ x: 1, y: 1, d: Direction.NORTH, s: -1 });
    setPath([]);
    setCommands([]);
    setPage(0);
  };

  const renderGrid = () => {
    const rows = [];
    const robotCells = generateRobotCells();

    for (let i = 0; i < 20; i++) {
      const cells = [
        <td key={i} className="axis w-5 h-5 md:w-8 md:h-8">
          <span className="font-bold text-[0.6rem] md:text-base">{19 - i}</span>
        </td>,
      ];

      for (let j = 0; j < 20; j++) {
        let foundOb = null;
        let foundRobotCell = null;

        for (const ob of obstacles) {
          const transformed = transformCoord(ob.x, ob.y);
          if (transformed.x === i && transformed.y === j) {
            foundOb = ob;
            break;
          }
        }

        if (!foundOb) {
          for (const cell of robotCells) {
            if (cell.x === i && cell.y === j) {
              foundRobotCell = cell;
              break;
            }
          }
        }

        if (foundOb) {
          if (foundOb.d === Direction.WEST) {
            cells.push(
              <td className="border border-l-4 border-l-red-500 w-5 h-5 md:w-8 md:h-8 bg-blue-700" />
            );
          } else if (foundOb.d === Direction.EAST) {
            cells.push(
              <td className="border border-r-4 border-r-red-500 w-5 h-5 md:w-8 md:h-8 bg-blue-700" />
            );
          } else if (foundOb.d === Direction.NORTH) {
            cells.push(
              <td className="border border-t-4 border-t-red-500 w-5 h-5 md:w-8 md:h-8 bg-blue-700" />
            );
          } else if (foundOb.d === Direction.SOUTH) {
            cells.push(
              <td className="border border-b-4 border-b-red-500 w-5 h-5 md:w-8 md:h-8 bg-blue-700" />
            );
          } else {
            cells.push(<td className="border w-5 h-5 md:w-8 md:h-8 bg-blue-700" />);
          }
        } else if (foundRobotCell) {
          if (foundRobotCell.d !== null) {
            cells.push(
              <td
                className={`border w-5 h-5 md:w-8 md:h-8 ${
                  foundRobotCell.s !== -1 ? "bg-red-500" : "bg-yellow-300"
                }`}
              />
            );
          } else {
            cells.push(
              <td className="bg-green-600 border w-5 h-5 md:w-8 md:h-8" />
            );
          }
        } else {

          cells.push(<td className="border w-5 h-5 md:w-8 md:h-8" />);
        }
      }

      rows.push(<tr key={19 - i}>{cells}</tr>);
    }

    const yAxis = [<td key={0} className="axis" />];
    for (let i = 0; i < 20; i++) {
      yAxis.push(
        <td className="axis w-5 h-5 md:w-8 md:h-8">
          <span className="font-bold text-[0.6rem] md:text-base">{i}</span>
        </td>
      );
    }
    rows.push(<tr key={20}>{yAxis}</tr>);
    return rows;
  };

  useEffect(() => {
    if (page >= path.length) return;
    setRobotState(path[page]);
  }, [page, path]);

  return (
    <div className="flex flex-col items-center justify-center">
      <h1>Algorithm Simulator</h1>

      {/* Robot Position Card */}
      <div className="card-panel w-full max-w-2xl mb-6">
        <h2>Robot Position</h2>
        <div className="flex gap-2 justify-center items-center">
          <span className="square-label">X</span>
          <input onChange={onChangeRobotX} type="number" min="1" max="18" className="square-input" />
          <span className="square-label">Y</span>
          <input onChange={onChangeRobotY} type="number" min="1" max="18" className="square-input" />
          <span className="square-label">D</span>
          <select onChange={onRobotDirectionInputChange} value={robotDir} className="square-input">
            <option value={ObDirection.NORTH}>Up</option>
            <option value={ObDirection.SOUTH}>Down</option>
            <option value={ObDirection.WEST}>Left</option>
            <option value={ObDirection.EAST}>Right</option>
          </select>
          <button className="btn btn-success px-4" onClick={onClickRobot}>SET</button>
        </div>
      </div>

      {/* Obstacles Card */}
      <div className="card-panel w-full max-w-2xl mb-6">
        <h2>Add Obstacles</h2>
        <div className="flex gap-2 justify-center items-center">
          <span className="square-label">X</span>
          <input onChange={onChangeX} type="number" min="0" max="19" className="square-input" />
          <span className="square-label">Y</span>
          <input onChange={onChangeY} type="number" min="0" max="19" className="square-input" />
          <span className="square-label">D</span>
          <select onChange={onDirectionInputChange} value={directionInput} className="square-input">
            <option value={ObDirection.NORTH}>Up</option>
            <option value={ObDirection.SOUTH}>Down</option>
            <option value={ObDirection.WEST}>Left</option>
            <option value={ObDirection.EAST}>Right</option>
            <option value={ObDirection.SKIP}>None</option>
          </select>
          <button className="btn btn-success px-4" onClick={onClickObstacle}>ADD</button>
        </div>
      </div>

      {/* Obstacles list */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-4">
        {obstacles.map((ob) => (
          <div
            key={ob.id}
            className="flex flex-col gap-1 p-3 bg-white text-gray-900 rounded-lg shadow-md border-2 border-cyan-500 text-sm font-medium"
          >
            <div>X: {ob.x}</div>
            <div>Y: {ob.y}</div>
            <div>D: {DirectionToString[ob.d]}</div>
            <button
              className="self-end text-red-500 hover:text-red-700"
              onClick={() => onRemoveObstacle(ob)}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Buttons */}
      <div className="btn-group btn-group-horizontal py-4">
        <button className="btn btn-error" onClick={onResetAll}>Reset All</button>
        <button className="btn btn-warning" onClick={onReset}>Reset Robot</button>
        <button className="btn btn-success" onClick={compute}>Submit</button>
      </div>

      {/* Path navigation */}
      {path.length > 0 && (
        <div className="flex flex-row items-center text-center bg-[var(--panel)] border border-[var(--border)] p-4 rounded-xl shadow-xl my-8">
          <button
            className="btn btn-circle"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
          >◀</button>
          <span className="mx-5 text-[var(--fg)]">
            Step: {page + 1} / {path.length}
          </span>
          <span className="mx-5 text-[var(--fg)]">{commands[page]}</span>
          <button
            className="btn btn-circle"
            disabled={page === path.length - 1}
            onClick={() => setPage(page + 1)}
          >▶</button>
        </div>
      )}

      {/* Grid */}
      <table className="border-separate border-spacing-0 table-grid">
        <tbody>{renderGrid()}</tbody>
      </table>
    </div>
  );
}

