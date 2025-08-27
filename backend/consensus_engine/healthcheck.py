#!/usr/bin/env python3
import http.client
import json
import os
import sys


def main():
    port = os.getenv('CONSENSUS_ENGINE_PORT')
    if port is None:
        print("Environment variable CONSENSUS_ENGINE_PORT is not set", file=sys.stderr)
        sys.exit(1)

    conn = http.client.HTTPConnection('127.0.0.1', port)
    try:
        conn.request('GET', '/api/consensus/health')
        res = conn.getresponse()
        body = res.read().decode('utf-8')

        try:
            payload = json.loads(body)
        except json.JSONDecodeError as err:
            print('Error parsing JSON response body:', err, file=sys.stderr)
            sys.exit(1)

        if payload.get('status') == 'ok':
            sys.exit(0)
        else:
            print('Unhealthy response received:', body, file=sys.stderr)
            sys.exit(1)

    except Exception as err:
        print('Error:', err, file=sys.stderr)
        sys.exit(1)
    finally:
        conn.close()

if __name__ == '__main__':
    main()
