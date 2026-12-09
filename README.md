# Game Sales Analysis Tool
## Description
This repository is for a video game sales analysis tool comprising of information from 3 static databases.

It was created for CSCI 370: Introduction to Databases as a group project.

## Needed Software
- Postgres SQL
- pgAdmin 4
- Docker

## How to Use

### Game View

When you connect to the website you will be presented with a list of games. 
If you would like to view specific information about any of them in particular you can click on it to view the information.

This initial display is not a complete list as the database contains nearly 900,000 games.
To view more of the complete list change the page using the page controls located directly beneath the list.

### Visualization

Near the top of the home page there is a hyperlink that takes you to a separate visualization page.

On this page there are filters that allow you to view information regarding subsets of our overall dataset. Once you have changed the filters you need to click the refresh visualization button to refresh the displays.

## How to Run

### For Container:

Ensure the docker container is built and running.

From root all you need to do is:

```
docker compose --env-file .env up --build
```

Once it has been built all that needs to be done in the future is:

```
docker compose up -d
```

or

```
docker compose down -d
```

### For DB:

Create/Load into DB in pgAdmin 4

- Host: localhost
- Port: 5432
- DB Name: course_db
- User: course_user
- Pass: course_password

#### To Upload DB State:

Ensure Docker container is running

```
docker compose up -d
```

Run the export script then add DB dump (from root)

```
docker compose exec postgres bash /internal-scripts/export-db.sh
git add .\database\current.dump
```

#### To Import DB State:

Ensure Docker container is running

```
docker compose up -d
```

Run the import script (from root)

```
docker compose exec -it postgres bash /internal-scripts/import-db.sh
```

### For Website:

Ensure Docker container is running

```
docker compose up -d
```

Connect to website: http://localhost:8000/

## Credits

- Julian Kroeger-Miller - @RezDead
- Kaiya Hatashita - @klhatashita
- Uriel Gonzalez - @ugonzalez001
